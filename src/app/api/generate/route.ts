import { zodTextFormat } from "openai/helpers/zod";
import { NextResponse } from "next/server";
import { z } from "zod";
import { GenerateBodySchema, ExperimentCopilotSchema } from "@/lib/schema";
import { buildPrompt } from "@/lib/prompt";
import { toMarkdown } from "@/lib/markdown";
import { AppError, getModelName, getOpenAIClient } from "@/lib/openai";

export const runtime = "nodejs";

function extractJSONObject(text: string) {
  const trimmed = text.trim();

  if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
    return trimmed;
  }

  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");

  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new AppError(
      "MODEL_OUTPUT_INVALID",
      "The model response did not contain a valid JSON object. Please try again.",
    );
  }

  return trimmed.slice(firstBrace, lastBrace + 1);
}

function parseStructuredOutput(rawText: string) {
  const textFormat = zodTextFormat(ExperimentCopilotSchema, "experiment_copilot");

  try {
    return (textFormat as { $parseRaw: (content: string) => z.infer<typeof ExperimentCopilotSchema> }).$parseRaw(
      rawText,
    );
  } catch {
    try {
      return ExperimentCopilotSchema.parse(JSON.parse(extractJSONObject(rawText)));
    } catch {
      throw new AppError(
        "MODEL_OUTPUT_INVALID",
        "The model returned content that could not be parsed into the required experiment schema.",
      );
    }
  }
}

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const body = GenerateBodySchema.parse(json);
    const client = getOpenAIClient();
    const textFormat = zodTextFormat(ExperimentCopilotSchema, "experiment_copilot");

    const response = await client.responses.create({
      model: getModelName(),
      input: buildPrompt(body),
      text: {
        format: textFormat,
      },
    });

    const rawText = response.output_text?.trim();

    if (!rawText) {
      throw new AppError(
        "MODEL_OUTPUT_INVALID",
        "The model returned an empty response. Please try again.",
      );
    }

    const data = parseStructuredOutput(rawText);

    return NextResponse.json({
      ok: true,
      data,
      markdown: toMarkdown(data),
    });
  } catch (error) {
    if (error instanceof AppError) {
      return NextResponse.json(
        {
          ok: false,
          code: error.code,
          error: error.message,
        },
        { status: 400 },
      );
    }

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          ok: false,
          code: "INVALID_INPUT",
          error: error.issues[0]?.message || "Invalid request body.",
        },
        { status: 400 },
      );
    }

    const message =
      error instanceof Error ? error.message : "The request failed unexpectedly. Please try again.";

    return NextResponse.json(
      {
        ok: false,
        code: "OPENAI_REQUEST_FAILED",
        error: message,
      },
      { status: 400 },
    );
  }
}

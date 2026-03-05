import OpenAI from "openai";

export class AppError extends Error {
  code: "MISSING_API_KEY" | "OPENAI_REQUEST_FAILED" | "MODEL_OUTPUT_INVALID";

  constructor(
    code: "MISSING_API_KEY" | "OPENAI_REQUEST_FAILED" | "MODEL_OUTPUT_INVALID",
    message: string,
  ) {
    super(message);
    this.code = code;
  }
}

export function getOpenAIClient() {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new AppError(
      "MISSING_API_KEY",
      "OPENAI_API_KEY is missing. Add it to .env.local before running generation.",
    );
  }

  return new OpenAI({ apiKey });
}

export function getModelName() {
  return process.env.OPENAI_MODEL || "gpt-4.1-mini";
}

"use client";

import { useState } from "react";
import { InputForm } from "@/components/input-form";
import { OutputPanel } from "@/components/output-panel";
import { defaultFormValues } from "@/lib/defaults";
import type { GenerateRequest, GenerateResponse } from "@/types/experiment";

const requiredFields: Array<keyof GenerateRequest> = ["product", "audience", "goal", "channel", "tone"];

export default function Home() {
  const [values, setValues] = useState<GenerateRequest>(defaultFormValues);
  const [result, setResult] = useState<GenerateResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [resultVersion, setResultVersion] = useState(0);

  function updateField(field: keyof GenerateRequest, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function resetForm() {
    setValues(defaultFormValues);
    setResult(null);
  }

  async function handleSubmit() {
    const hasBlankRequiredField = requiredFields.some((field) => !values[field]?.trim());

    if (hasBlankRequiredField) {
      setResult({
        ok: false,
        code: "INVALID_INPUT",
        error: "Fill in Product, Audience, Goal, Channel, and Tone before generating.",
      });
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      const payload = (await response.json()) as GenerateResponse;
      setResult(payload);
      if (payload.ok) {
        setResultVersion((current) => current + 1);
      }
    } catch (error) {
      setResult({
        ok: false,
        code: "OPENAI_REQUEST_FAILED",
        error: error instanceof Error ? error.message : "The request failed unexpectedly.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="pageShell">
      <section className="hero">
        <div className="hero__intro">
          <p className="eyebrow">Heidi Growth AI Enablement challenge</p>
          <h1>Experiment Copilot</h1>
          <p className="hero__lede">
            A working prototype for turning rough growth briefs into copy variants, experiment logic,
            tracking requirements, and adoption-ready outputs.
          </p>
          <p className="hero__detail">
            Focused on Heidi&apos;s onboarding experimentation workflow: from brief to ship-ready ticket.
          </p>
        </div>
        <div className="hero__pills">
          <span>10x faster experiment drafting</span>
          <span>Structured for Growth teams</span>
          <span>Ready for Notion / Jira</span>
        </div>
      </section>

      <section className="workflowStrip">
        <article className="workflowCard">
          <span>Chosen function</span>
          <p>Onboarding experimentation</p>
        </article>
        <article className="workflowCard">
          <span>Core bottleneck</span>
          <p>Turning a vague growth idea into a measurable, trackable experiment ticket</p>
        </article>
        <article className="workflowCard">
          <span>Output</span>
          <p>Variants, hypothesis, metrics, guardrails, tracking checklist, and adoption notes</p>
        </article>
      </section>

      <section className="workspace workspace--stacked">
        <InputForm values={values} disabled={loading} onChange={updateField} onSubmit={handleSubmit} onReset={resetForm} />
        <OutputPanel key={resultVersion} result={result} loading={loading} brief={values} />
      </section>
    </main>
  );
}

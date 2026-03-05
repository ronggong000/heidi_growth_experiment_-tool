import { z } from "zod";

export const ExperimentVariantSchema = z.object({
  headline: z.string().min(1),
  subheadline: z.string().min(1),
  cta: z.string().min(1),
  hypothesis: z.string().min(1),
  risk: z.string().min(1),
  best_for: z.string().min(1),
});

export const ExperimentCopilotSchema = z.object({
  summary: z.string().min(1),
  before_after: z.object({
    before_workflow: z.string().min(1),
    after_workflow: z.string().min(1),
    time_saved_estimate: z.string().min(1),
    why_it_matters: z.string().min(1),
  }),
  variants: z.array(ExperimentVariantSchema).length(10),
  experiment_plan: z.object({
    objective: z.string().min(1),
    primary_metric: z.string().min(1),
    secondary_metrics: z.array(z.string().min(1)).min(1),
    guardrails: z.array(z.string().min(1)).min(1),
    audience: z.string().min(1),
    duration_estimate: z.string().min(1),
    success_criteria: z.string().min(1),
  }),
  tracking_checklist: z.object({
    events: z
      .array(
        z.object({
          name: z.string().min(1),
          when: z.string().min(1),
          properties: z.array(z.string().min(1)).min(1),
        }),
      )
      .min(2),
    notes: z.string().min(1),
  }),
  adoption: z.object({
    who_uses: z.string().min(1),
    when_to_use: z.string().min(1),
    how_to_integrate: z.string().min(1),
  }),
});

export const GenerateBodySchema = z.object({
  product: z.string().trim().min(3),
  audience: z.string().trim().min(3),
  goal: z.string().trim().min(3),
  channel: z.string().trim().min(3),
  tone: z.string().trim().min(2),
  constraints: z.string().optional().default(""),
  currentCopy: z.string().optional().default(""),
  desiredOutcome: z.string().optional().default(""),
});

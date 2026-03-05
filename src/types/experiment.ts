export type ExperimentVariant = {
  headline: string;
  subheadline: string;
  cta: string;
  hypothesis: string;
  risk: string;
  best_for: string;
};

export type TrackingEvent = {
  name: string;
  when: string;
  properties: string[];
};

export type ExperimentCopilotOutput = {
  summary: string;
  before_after: {
    before_workflow: string;
    after_workflow: string;
    time_saved_estimate: string;
    why_it_matters: string;
  };
  variants: ExperimentVariant[];
  experiment_plan: {
    objective: string;
    primary_metric: string;
    secondary_metrics: string[];
    guardrails: string[];
    audience: string;
    duration_estimate: string;
    success_criteria: string;
  };
  tracking_checklist: {
    events: TrackingEvent[];
    notes: string;
  };
  adoption: {
    who_uses: string;
    when_to_use: string;
    how_to_integrate: string;
  };
};

export type GenerateRequest = {
  product: string;
  audience: string;
  goal: string;
  channel: string;
  tone: string;
  constraints?: string;
  currentCopy?: string;
  desiredOutcome?: string;
};

export type GenerateResponse =
  | {
      ok: true;
      data: ExperimentCopilotOutput;
      markdown: string;
    }
  | {
      ok: false;
      error: string;
      code?:
        | "MISSING_API_KEY"
        | "INVALID_INPUT"
        | "MODEL_OUTPUT_INVALID"
        | "OPENAI_REQUEST_FAILED";
    };

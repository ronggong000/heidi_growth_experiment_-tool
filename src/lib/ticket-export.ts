import type { ExperimentCopilotOutput, ExperimentVariant } from "@/types/experiment";

type TicketExportInput = {
  product: string;
  audience: string;
  goal: string;
  channel: string;
  selectedVariantIndexes: number[];
  data: ExperimentCopilotOutput;
};

function formatList(items: string[]) {
  return items.map((item) => `- ${item}`).join("\n");
}

function formatVariant(variant: ExperimentVariant, index: number) {
  return `### Variant ${index + 1}
- Headline: ${variant.headline}
- Subheadline: ${variant.subheadline}
- CTA: ${variant.cta}
- Hypothesis: ${variant.hypothesis}
- Risk: ${variant.risk}
- Best for: ${variant.best_for}`;
}

export function buildHeidiTicketMarkdown({
  product,
  audience,
  goal,
  channel,
  selectedVariantIndexes,
  data,
}: TicketExportInput) {
  const selectedVariants = selectedVariantIndexes.map((index) => data.variants[index]).filter(Boolean);
  const selectedVariantLines = selectedVariants
    .map((variant, position) => formatVariant(variant, selectedVariantIndexes[position]))
    .join("\n\n");

  const qaChecklist = [
    "Confirm experiment assignment is random and persists across sessions.",
    "Verify variant_id is attached to every tracked event.",
    "Validate primary metric query returns non-zero volume for all selected variants.",
    "Confirm guardrail dashboards are monitored before full rollout.",
    "Prepare rollback plan if activation lifts but guardrails regress.",
  ];

  return `# Heidi Growth Ticket

## Ticket Meta
- Team: Growth / Onboarding Experimentation
- Workflow rule: Every experiment ticket must include exactly one primary metric, at least one guardrail, variant_id instrumentation, and a rollback plan.
- Exported variants: ${selectedVariantIndexes.map((index) => `Variant ${index + 1}`).join(", ")}
- Channel: ${channel}

## Background
- Product: ${product}
- Audience: ${audience}
- Goal: ${goal}

## Recommendation
${data.summary}

## Hypothesis
${data.before_after.why_it_matters}

## Selected Variants
${selectedVariantLines}

## Metrics
- Primary metric: ${data.experiment_plan.primary_metric}
- Secondary metrics:
${formatList(data.experiment_plan.secondary_metrics)}
- Guardrails:
${formatList(data.experiment_plan.guardrails)}
- Success criteria: ${data.experiment_plan.success_criteria}
- Duration estimate: ${data.experiment_plan.duration_estimate}

## Tracking Requirements
${data.tracking_checklist.events
  .map(
    (event) => `- ${event.name}
  - When: ${event.when}
  - Properties: ${event.properties.join(", ")}`,
  )
  .join("\n")}

Notes: ${data.tracking_checklist.notes}

## QA Checklist
${formatList(qaChecklist)}

## Rollout Plan
- Start with the selected variants only.
- Review activation lift after the first stable data window.
- If guardrails hold, expand to the broader onboarding audience.

## Adoption
- Who uses it: ${data.adoption.who_uses}
- When to use it: ${data.adoption.when_to_use}
- How to integrate: ${data.adoption.how_to_integrate}
`;
}

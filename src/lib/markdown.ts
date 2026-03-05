import type { ExperimentCopilotOutput } from "@/types/experiment";

function bulletList(items: string[]) {
  return items.map((item) => `- ${item}`).join("\n");
}

export function toMarkdown(data: ExperimentCopilotOutput) {
  const variants = data.variants
    .map(
      (variant, index) => `### Variant ${index + 1}
- Headline: ${variant.headline}
- Subheadline: ${variant.subheadline}
- CTA: ${variant.cta}
- Hypothesis: ${variant.hypothesis}
- Risk: ${variant.risk}
- Best for: ${variant.best_for}`,
    )
    .join("\n\n");

  const tracking = data.tracking_checklist.events
    .map(
      (event) => `- ${event.name}
  - When: ${event.when}
  - Properties: ${event.properties.join(", ")}`,
    )
    .join("\n");

  return `# Experiment Copilot Output

## Summary
${data.summary}

## Before vs After
- Before workflow: ${data.before_after.before_workflow}
- After workflow: ${data.before_after.after_workflow}
- Time saved estimate: ${data.before_after.time_saved_estimate}
- Why it matters: ${data.before_after.why_it_matters}

## Variants
${variants}

## Experiment Plan
- Objective: ${data.experiment_plan.objective}
- Primary metric: ${data.experiment_plan.primary_metric}
- Secondary metrics:
${bulletList(data.experiment_plan.secondary_metrics)}
- Guardrails:
${bulletList(data.experiment_plan.guardrails)}
- Audience: ${data.experiment_plan.audience}
- Duration estimate: ${data.experiment_plan.duration_estimate}
- Success criteria: ${data.experiment_plan.success_criteria}

## Tracking Checklist
${tracking}

Notes: ${data.tracking_checklist.notes}

## Adoption
- Who uses it: ${data.adoption.who_uses}
- When to use it: ${data.adoption.when_to_use}
- How to integrate: ${data.adoption.how_to_integrate}
`;
}

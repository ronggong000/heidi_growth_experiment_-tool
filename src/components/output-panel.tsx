"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/copy-button";
import { InlineEditable } from "@/components/inline-editable";
import { StatusBanner } from "@/components/status-banner";
import { VariantCard } from "@/components/variant-card";
import { buildHeidiTicketMarkdown } from "@/lib/ticket-export";
import { toMarkdown } from "@/lib/markdown";
import type { ExperimentCopilotOutput, GenerateRequest, GenerateResponse, TrackingEvent } from "@/types/experiment";

type OutputPanelProps = {
  result: GenerateResponse | null;
  loading: boolean;
  brief: GenerateRequest;
};

function cloneOutput(data: ExperimentCopilotOutput): ExperimentCopilotOutput {
  return JSON.parse(JSON.stringify(data)) as ExperimentCopilotOutput;
}

export function OutputPanel({ result, loading, brief }: OutputPanelProps) {
  const [draft, setDraft] = useState<ExperimentCopilotOutput | null>(result?.ok ? cloneOutput(result.data) : null);
  const [selectedVariants, setSelectedVariants] = useState<number[]>(result?.ok ? [0, 1] : []);

  const exportMarkdown = useMemo(() => (draft ? toMarkdown(draft) : ""), [draft]);
  const exportJson = useMemo(() => (draft ? JSON.stringify(draft, null, 2) : ""), [draft]);
  const ticketMarkdown = useMemo(() => {
    if (!draft || selectedVariants.length === 0) {
      return "";
    }

    return buildHeidiTicketMarkdown({
      product: brief.product,
      audience: brief.audience,
      goal: brief.goal,
      channel: brief.channel,
      selectedVariantIndexes: selectedVariants,
      data: draft,
    });
  }, [brief.audience, brief.channel, brief.goal, brief.product, draft, selectedVariants]);

  function updateDraft(mutator: (current: ExperimentCopilotOutput) => ExperimentCopilotOutput) {
    setDraft((current) => (current ? mutator(current) : current));
  }

  function updateVariant(index: number, field: keyof ExperimentCopilotOutput["variants"][number], value: string) {
    updateDraft((current) => ({
      ...current,
      variants: current.variants.map((variant, variantIndex) =>
        variantIndex === index ? { ...variant, [field]: value } : variant,
      ),
    }));
  }

  function updateTrackingEvent(index: number, field: keyof TrackingEvent, value: string) {
    updateDraft((current) => ({
      ...current,
      tracking_checklist: {
        ...current.tracking_checklist,
        events: current.tracking_checklist.events.map((event, eventIndex) => {
          if (eventIndex !== index) {
            return event;
          }

          if (field === "properties") {
            return {
              ...event,
              properties: value
                .split("\n")
                .map((item) => item.trim())
                .filter(Boolean),
            };
          }

          return {
            ...event,
            [field]: value,
          };
        }),
      },
    }));
  }

  function updateListField(
    section: "experiment_plan",
    field: "secondary_metrics" | "guardrails",
    value: string,
  ) {
    updateDraft((current) => ({
      ...current,
      experiment_plan: {
        ...current.experiment_plan,
        [field]: value
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),
      },
    }));
  }

  function toggleVariant(index: number) {
    setSelectedVariants((current) =>
      current.includes(index) ? current.filter((item) => item !== index) : [...current, index].sort((a, b) => a - b),
    );
  }

  function downloadTicket() {
    if (!ticketMarkdown) {
      return;
    }

    const blob = new Blob([ticketMarkdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `heidi-growth-ticket-${selectedVariants.map((index) => index + 1).join("-")}.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  if (loading) {
    return (
      <section className="panel outputPanel">
        <div className="panelHeading">
          <div>
            <p className="sectionKicker">Step 2</p>
            <h2>Building your experiment pack</h2>
          </div>
        </div>
        <div className="loadingState">
          <div className="loadingBar" />
          <div className="loadingBar loadingBar--short" />
          <div className="loadingBar" />
          <p>Drafting variants, metrics, tracking, and adoption guidance.</p>
        </div>
      </section>
    );
  }

  if (!result) {
    return (
      <section className="panel outputPanel">
        <div className="panelHeading">
          <div>
            <p className="sectionKicker">Step 2</p>
            <h2>What this tool produces</h2>
          </div>
        </div>
        <div className="emptyState">
          <p>Generate once to get a structured experiment pack with:</p>
          <ul>
            <li>10 copy variants with hypotheses and risks</li>
            <li>editable metrics, guardrails, and tracking requirements</li>
            <li>multi-select variant export for ship-ready tickets</li>
            <li>a downloadable Heidi-style experiment work order</li>
          </ul>
        </div>
      </section>
    );
  }

  if (!result.ok) {
    return (
      <section className="panel outputPanel">
        <div className="panelHeading">
          <div>
            <p className="sectionKicker">Step 2</p>
            <h2>Request failed</h2>
          </div>
        </div>
        <StatusBanner tone="error" title={result.code || "ERROR"} message={result.error} />
      </section>
    );
  }

  if (!draft) {
    return null;
  }

  return (
    <section className="panel outputPanel">
      <div className="panelHeading">
        <div>
          <p className="sectionKicker">Step 2</p>
          <h2>Generated experiment pack</h2>
        </div>
        <div className="panelActions">
          <CopyButton label="Copy Markdown" text={exportMarkdown} />
          <CopyButton label="Copy JSON" text={exportJson} />
          <button className="secondaryButton" type="button" onClick={downloadTicket} disabled={!ticketMarkdown}>
            Download ticket
          </button>
        </div>
      </div>

      <section className="summaryCard">
        <p className="summaryCard__label">Executive summary</p>
        <InlineEditable value={draft.summary} multiline onChange={(value) => updateDraft((current) => ({ ...current, summary: value }))} />
      </section>

      <section className="productFitCallout">
        <p className="productFitCallout__title">Why this is right for Heidi</p>
        <p className="productFitCallout__body">
          This tool is for Heidi&apos;s growth team, specifically onboarding experimentation. It removes the
          bottleneck between a vague growth idea and a ship-ready experiment ticket by generating copy,
          hypothesis, metric definitions, and tracking requirements in one pass.
        </p>
      </section>

      <section className="metricsGrid">
        <article className="metricCard metricCard--sand">
          <span>Before</span>
          <InlineEditable
            value={draft.before_after.before_workflow}
            multiline
            onChange={(value) =>
              updateDraft((current) => ({
                ...current,
                before_after: { ...current.before_after, before_workflow: value },
              }))
            }
          />
        </article>
        <article className="metricCard metricCard--sage">
          <span>After</span>
          <InlineEditable
            value={draft.before_after.after_workflow}
            multiline
            onChange={(value) =>
              updateDraft((current) => ({
                ...current,
                before_after: { ...current.before_after, after_workflow: value },
              }))
            }
          />
        </article>
        <article className="metricCard metricCard--accent">
          <span>Time saved</span>
          <InlineEditable
            value={draft.before_after.time_saved_estimate}
            onChange={(value) =>
              updateDraft((current) => ({
                ...current,
                before_after: { ...current.before_after, time_saved_estimate: value },
              }))
            }
          />
        </article>
        <article className="metricCard metricCard--blush">
          <span>Why it matters</span>
          <InlineEditable
            value={draft.before_after.why_it_matters}
            multiline
            onChange={(value) =>
              updateDraft((current) => ({
                ...current,
                before_after: { ...current.before_after, why_it_matters: value },
              }))
            }
          />
        </article>
      </section>

      <section className="contentSection">
        <div className="sectionHeading">
          <h3>10 variants</h3>
          <p>Select the variants you actually want to ship. Only selected variants go into the downloadable ticket.</p>
        </div>
        <div className="selectionToolbar">
          <p>{selectedVariants.length} selected</p>
          <button className="secondaryButton" type="button" onClick={() => setSelectedVariants(draft.variants.map((_, index) => index))}>
            Select all
          </button>
          <button className="secondaryButton" type="button" onClick={() => setSelectedVariants([])}>
            Clear
          </button>
        </div>
        <div className="variantsList">
          {draft.variants.map((variant, index) => (
            <VariantCard
              key={`${index}-${variant.headline}`}
              index={index}
              variant={variant}
              selected={selectedVariants.includes(index)}
              onToggle={() => toggleVariant(index)}
              onChange={(field, value) => updateVariant(index, field, value)}
            />
          ))}
        </div>
      </section>

      <section className="contentSection stackSection">
        <article className="subPanel subPanel--tintA">
          <div className="sectionHeading">
            <h3>Experiment plan</h3>
          </div>
          <div className="editableGrid">
            <InlineEditable
              label="Objective"
              value={draft.experiment_plan.objective}
              multiline
              onChange={(value) =>
                updateDraft((current) => ({
                  ...current,
                  experiment_plan: { ...current.experiment_plan, objective: value },
                }))
              }
            />
            <InlineEditable
              label="Primary metric"
              value={draft.experiment_plan.primary_metric}
              onChange={(value) =>
                updateDraft((current) => ({
                  ...current,
                  experiment_plan: { ...current.experiment_plan, primary_metric: value },
                }))
              }
            />
            <InlineEditable
              label="Secondary metrics"
              value={draft.experiment_plan.secondary_metrics.join("\n")}
              multiline
              onChange={(value) => updateListField("experiment_plan", "secondary_metrics", value)}
            />
            <InlineEditable
              label="Guardrails"
              value={draft.experiment_plan.guardrails.join("\n")}
              multiline
              onChange={(value) => updateListField("experiment_plan", "guardrails", value)}
            />
            <InlineEditable
              label="Audience"
              value={draft.experiment_plan.audience}
              multiline
              onChange={(value) =>
                updateDraft((current) => ({
                  ...current,
                  experiment_plan: { ...current.experiment_plan, audience: value },
                }))
              }
            />
            <InlineEditable
              label="Duration estimate"
              value={draft.experiment_plan.duration_estimate}
              onChange={(value) =>
                updateDraft((current) => ({
                  ...current,
                  experiment_plan: { ...current.experiment_plan, duration_estimate: value },
                }))
              }
            />
            <InlineEditable
              label="Success criteria"
              value={draft.experiment_plan.success_criteria}
              multiline
              onChange={(value) =>
                updateDraft((current) => ({
                  ...current,
                  experiment_plan: { ...current.experiment_plan, success_criteria: value },
                }))
              }
            />
          </div>
        </article>

        <article className="subPanel subPanel--tintB">
          <div className="sectionHeading">
            <h3>Tracking checklist</h3>
            <p>Heidi rule: every event must carry a stable variant_id once the test is live.</p>
          </div>
          <div className="trackingList">
            {draft.tracking_checklist.events.map((event, index) => (
              <div key={event.name} className="trackingItem trackingItem--editable">
                <InlineEditable label="Event name" value={event.name} onChange={(value) => updateTrackingEvent(index, "name", value)} />
                <InlineEditable label="When" value={event.when} multiline onChange={(value) => updateTrackingEvent(index, "when", value)} />
                <InlineEditable
                  label="Properties"
                  value={event.properties.join("\n")}
                  multiline
                  onChange={(value) => updateTrackingEvent(index, "properties", value)}
                />
              </div>
            ))}
          </div>
          <InlineEditable
            className="trackingNote"
            label="Tracking notes"
            value={draft.tracking_checklist.notes}
            multiline
            onChange={(value) =>
              updateDraft((current) => ({
                ...current,
                tracking_checklist: { ...current.tracking_checklist, notes: value },
              }))
            }
          />
        </article>

        <article className="subPanel subPanel--tintC">
          <div className="sectionHeading">
            <h3>Adoption notes</h3>
          </div>
          <div className="editableGrid">
            <InlineEditable
              label="Who uses it"
              value={draft.adoption.who_uses}
              multiline
              onChange={(value) =>
                updateDraft((current) => ({
                  ...current,
                  adoption: { ...current.adoption, who_uses: value },
                }))
              }
            />
            <InlineEditable
              label="When to use it"
              value={draft.adoption.when_to_use}
              multiline
              onChange={(value) =>
                updateDraft((current) => ({
                  ...current,
                  adoption: { ...current.adoption, when_to_use: value },
                }))
              }
            />
            <InlineEditable
              label="How to integrate"
              value={draft.adoption.how_to_integrate}
              multiline
              onChange={(value) =>
                updateDraft((current) => ({
                  ...current,
                  adoption: { ...current.adoption, how_to_integrate: value },
                }))
              }
            />
          </div>
        </article>

        <article className="subPanel subPanel--ticket">
          <div className="sectionHeading">
            <h3>Heidi work order export</h3>
            <p>This export follows a virtual team rule: selected variants only, one primary metric, guardrails, tracking, and QA checklist.</p>
          </div>
          <div className="ticketRules">
            <p>Included variants: {selectedVariants.length > 0 ? selectedVariants.map((index) => `V${index + 1}`).join(", ") : "None selected"}</p>
            <p>Format: Markdown work order ready for Notion or Jira import</p>
          </div>
          <div className="panelActions">
            <CopyButton label="Copy ticket" text={ticketMarkdown} disabled={!ticketMarkdown} />
            <button className="secondaryButton" type="button" onClick={downloadTicket} disabled={!ticketMarkdown}>
              Download .md
            </button>
          </div>
          <pre className="ticketPreview">{ticketMarkdown || "Select at least one variant to preview the work order."}</pre>
        </article>
      </section>
    </section>
  );
}

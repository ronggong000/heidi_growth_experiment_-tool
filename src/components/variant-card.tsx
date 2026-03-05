"use client";

import { InlineEditable } from "@/components/inline-editable";
import type { ExperimentVariant } from "@/types/experiment";

type VariantCardProps = {
  index: number;
  variant: ExperimentVariant;
  selected: boolean;
  onToggle: () => void;
  onChange: (field: keyof ExperimentVariant, value: string) => void;
};

export function VariantCard({ index, variant, selected, onToggle, onChange }: VariantCardProps) {
  return (
    <article className={`variantCard ${selected ? "variantCard--selected" : ""}`}>
      <div className="variantCard__header">
        <div>
          <div className="variantCard__eyebrow">Variant {index + 1}</div>
          <p className="variantCard__hint">Click any field to refine it before export.</p>
        </div>
        <label className="variantSelect">
          <input type="checkbox" checked={selected} onChange={onToggle} />
          <span>Select</span>
        </label>
      </div>

      <InlineEditable value={variant.headline} multiline onChange={(value) => onChange("headline", value)} />
      <InlineEditable
        className="variantCard__subheadline"
        value={variant.subheadline}
        multiline
        onChange={(value) => onChange("subheadline", value)}
      />

      <div className="variantCard__meta">
        <InlineEditable label="CTA" value={variant.cta} onChange={(value) => onChange("cta", value)} />
        <InlineEditable
          label="Hypothesis"
          value={variant.hypothesis}
          multiline
          onChange={(value) => onChange("hypothesis", value)}
        />
        <InlineEditable label="Risk" value={variant.risk} multiline onChange={(value) => onChange("risk", value)} />
        <InlineEditable
          label="Best for"
          value={variant.best_for}
          multiline
          onChange={(value) => onChange("best_for", value)}
        />
      </div>
    </article>
  );
}

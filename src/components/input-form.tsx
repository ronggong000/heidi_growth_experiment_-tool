import type { GenerateRequest } from "@/types/experiment";

type InputFormProps = {
  values: GenerateRequest;
  disabled: boolean;
  onChange: (field: keyof GenerateRequest, value: string) => void;
  onSubmit: () => void;
  onReset: () => void;
};

export function InputForm({ values, disabled, onChange, onSubmit, onReset }: InputFormProps) {
  return (
    <section className="panel inputPanel">
      <div className="panelHeading">
        <div>
          <p className="sectionKicker">Step 1</p>
          <h2>Experiment brief</h2>
        </div>
        <button className="secondaryButton" type="button" onClick={onReset} disabled={disabled}>
          Reset demo
        </button>
      </div>

      <p className="panelIntro">
        Define the onboarding experiment: product context, target audience, activation goal, current copy,
        and constraints. The tool will turn this into a ship-ready experiment draft.
      </p>

      <div className="formGrid">
        <label className="field field--full">
          <span>Product</span>
          <textarea
            rows={4}
            value={values.product}
            onChange={(event) => onChange("product", event.target.value)}
            disabled={disabled}
          />
        </label>

        <label className="field field--full">
          <span>Audience</span>
          <textarea
            rows={3}
            value={values.audience}
            onChange={(event) => onChange("audience", event.target.value)}
            disabled={disabled}
          />
        </label>

        <label className="field field--full">
          <span>Goal</span>
          <textarea
            rows={3}
            value={values.goal}
            onChange={(event) => onChange("goal", event.target.value)}
            disabled={disabled}
          />
        </label>

        <label className="field">
          <span>Channel / page type</span>
          <input
            value={values.channel}
            onChange={(event) => onChange("channel", event.target.value)}
            disabled={disabled}
          />
        </label>

        <label className="field">
          <span>Tone</span>
          <input
            value={values.tone}
            onChange={(event) => onChange("tone", event.target.value)}
            disabled={disabled}
          />
        </label>

        <label className="field field--full">
          <span>Constraints</span>
          <textarea
            rows={3}
            value={values.constraints}
            onChange={(event) => onChange("constraints", event.target.value)}
            disabled={disabled}
          />
        </label>

        <label className="field field--full">
          <span>Current copy</span>
          <textarea
            rows={4}
            value={values.currentCopy}
            onChange={(event) => onChange("currentCopy", event.target.value)}
            disabled={disabled}
          />
        </label>

        <label className="field field--full">
          <span>Desired outcome</span>
          <textarea
            rows={3}
            value={values.desiredOutcome}
            onChange={(event) => onChange("desiredOutcome", event.target.value)}
            disabled={disabled}
          />
        </label>
      </div>

      <div className="callout">
        <p className="callout__title">Runtime note</p>
        <p className="callout__body">Create `.env.local` with `OPENAI_API_KEY` before generating.</p>
      </div>

      <button className="primaryButton" type="button" onClick={onSubmit} disabled={disabled}>
        {disabled ? "Generating..." : "Generate experiment pack"}
      </button>
    </section>
  );
}

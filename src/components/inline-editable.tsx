"use client";

import { useEffect, useRef, useState } from "react";

type InlineEditableProps = {
  label?: string;
  value: string;
  multiline?: boolean;
  placeholder?: string;
  className?: string;
  onChange: (value: string) => void;
};

export function InlineEditable({
  label,
  value,
  multiline = false,
  placeholder,
  className,
  onChange,
}: InlineEditableProps) {
  const [editing, setEditing] = useState(false);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select?.();
    }
  }, [editing]);

  function finishEditing() {
    setEditing(false);
  }

  return (
    <div className={className}>
      {label ? <span className="editableLabel">{label}</span> : null}
      {editing ? (
        multiline ? (
          <textarea
            ref={inputRef as React.RefObject<HTMLTextAreaElement>}
            className="inlineEditor inlineEditor--multiline"
            rows={3}
            value={value}
            placeholder={placeholder}
            onChange={(event) => onChange(event.target.value)}
            onBlur={finishEditing}
          />
        ) : (
          <input
            ref={inputRef as React.RefObject<HTMLInputElement>}
            className="inlineEditor"
            value={value}
            placeholder={placeholder}
            onChange={(event) => onChange(event.target.value)}
            onBlur={finishEditing}
          />
        )
      ) : (
        <button
          type="button"
          className={`inlineDisplay ${multiline ? "inlineDisplay--multiline" : ""}`}
          onClick={() => setEditing(true)}
        >
          {value || placeholder || "Click to edit"}
        </button>
      )}
    </div>
  );
}

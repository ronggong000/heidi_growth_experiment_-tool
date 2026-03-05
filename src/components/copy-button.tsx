"use client";

import { useState } from "react";

type CopyButtonProps = {
  label: string;
  text: string;
  disabled?: boolean;
};

export function CopyButton({ label, text, disabled }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (disabled) {
      return;
    }

    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <button className="secondaryButton" type="button" onClick={handleCopy} disabled={disabled}>
      {copied ? "Copied" : label}
    </button>
  );
}

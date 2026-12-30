import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

function fallbackCopy(code: HTMLElement): boolean {
  if (!window.getSelection) return false;

  const selection = window.getSelection();
  if (!selection) return false;

  const range = document.createRange();
  range.selectNodeContents(code);
  selection.removeAllRanges();
  selection.addRange(range);

  let copied: boolean;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }

  selection.removeAllRanges();
  return copied;
}

async function copyCodeElement(code: HTMLElement): Promise<boolean> {
  if (
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === "function"
  ) {
    try {
      await navigator.clipboard.writeText(code.textContent ?? "");
      return true;
    } catch {
      return fallbackCopy(code);
    }
  }
  return fallbackCopy(code);
}

interface CodeBlockProps {
  label: string;
  ariaLabel: string;
  code: string;
  onAnnounce: (message: string) => void;
  successMessage?: string;
  failureMessage?: string;
  feedbackMs?: number;
}

export function CodeBlock({
  label,
  ariaLabel,
  code,
  onAnnounce,
  successMessage = "Code copied to clipboard.",
  failureMessage = "Copy failed. Select the code and copy it manually.",
  feedbackMs = 2000,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const codeRef = useRef<HTMLElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    },
    [],
  );

  const handleCopy = async () => {
    const codeElement = codeRef.current;
    if (!codeElement) return;

    const copiedOk = await copyCodeElement(codeElement);
    if (!copiedOk) {
      onAnnounce(failureMessage);
      return;
    }

    setCopied(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
      timerRef.current = null;
    }, feedbackMs);
    onAnnounce(successMessage);
  };

  return (
    <div className="overflow-hidden rounded-card border border-code-border bg-code-bg text-code-text">
      <div className="flex h-11 items-center justify-between gap-4 border-b border-code-border bg-code-surface pr-1 pl-4">
        <span className="font-mono text-eyebrow leading-[1.3] tracking-[0.08em] text-code-muted uppercase">
          {label}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-11 items-center gap-2 rounded-control px-3 text-label leading-[1.3] font-medium text-code-muted transition-colors duration-[120ms] ease-[cubic-bezier(.2,0,0,1)] hover:text-code-text focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-code-focus [html:not(.js)_&]:hidden"
        >
          {copied ? (
            <Check className="size-4" strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Copy className="size-4" strokeWidth={1.75} aria-hidden="true" />
          )}
          <span className={copied ? "text-code-success" : undefined}>
            {copied ? "Copied" : "Copy"}
          </span>
        </button>
      </div>
      <pre
        tabIndex={0}
        aria-label={ariaLabel}
        className="overflow-x-auto px-4 py-4 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-code-focus md:px-5"
      >
        <code
          ref={codeRef}
          className="font-mono text-code leading-[1.6] whitespace-pre text-code-text"
        >
          {code}
        </code>
      </pre>
    </div>
  );
}

import type { ButtonHTMLAttributes } from "react";
import { Check } from "lucide-react";
import { cx } from "../../lib/cx";

type FilterChipProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  selected?: boolean;
  count?: number;
};

/** Single-select topic/difficulty chip with 44px minimum target height. */
export function FilterChip({
  selected = false,
  count,
  className,
  children,
  type = "button",
  ...props
}: FilterChipProps) {
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={cx(
        "inline-flex min-h-11 items-center gap-1.5 rounded-control border px-3 py-2 text-label leading-[1.3] font-medium whitespace-nowrap transition-colors duration-[120ms] ease-[cubic-bezier(.2,0,0,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
        selected
          ? "border-transparent bg-primary-bg text-primary-fg"
          : "border-control-border bg-surface text-text hover:border-control-border-hover hover:bg-ghost-hover",
        className,
      )}
      {...props}
    >
      {selected ? (
        <Check
          className="size-4 shrink-0"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      ) : null}
      <span>{children}</span>
      {typeof count === "number" ? (
        <span
          className={cx(
            "font-mono text-[0.75rem] tabular-nums",
            selected ? "text-primary-fg/80" : "text-text-muted",
          )}
        >
          {count}
        </span>
      ) : null}
    </button>
  );
}

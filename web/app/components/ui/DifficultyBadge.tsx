import { cx } from "../../lib/cx";

const LEVELS: Record<string, number> = {
  beginner: 1,
  intermediate: 2,
  advanced: 3,
};

interface DifficultyBadgeProps {
  difficulty: string;
  label: string;
  className?: string;
}

/** Neutral 28px difficulty badge with three decorative level bars. */
export function DifficultyBadge({
  difficulty,
  label,
  className,
}: DifficultyBadgeProps) {
  const level = LEVELS[difficulty.toLowerCase()] ?? 1;

  return (
    <span
      className={cx(
        "inline-flex h-7 items-center gap-1.5 rounded-control bg-surface-muted px-2 text-caption leading-[1.3] font-medium text-text-secondary",
        className,
      )}
    >
      <span className="flex items-end gap-0.5" aria-hidden="true">
        {[1, 2, 3].map((bar) => (
          <span
            key={bar}
            className={cx(
              "w-0.5 rounded-full",
              bar === 1 ? "h-1.5" : bar === 2 ? "h-2" : "h-2.5",
              bar <= level ? "bg-text-secondary" : "bg-line-strong",
            )}
          />
        ))}
      </span>
      {label}
    </span>
  );
}

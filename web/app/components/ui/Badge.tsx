import type { HTMLAttributes } from "react";
import { cx } from "../../lib/cx";

export function Badge({
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cx(
        "inline-flex items-center rounded-control bg-surface-muted px-2 py-1 text-[0.75rem] leading-[1.45] text-text-secondary",
        className,
      )}
      {...props}
    />
  );
}

import type { ButtonHTMLAttributes } from "react";
import { cx } from "../../lib/cx";

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "ghost" | "secondary";
};

export function IconButton({
  variant = "ghost",
  className,
  type = "button",
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      className={cx(
        "inline-flex size-11 shrink-0 items-center justify-center rounded-control transition-colors duration-[120ms] ease-[cubic-bezier(.2,0,0,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:cursor-not-allowed disabled:opacity-[.48]",
        variant === "secondary"
          ? "border border-secondary-border bg-secondary-bg text-secondary-fg hover:bg-secondary-hover"
          : "text-text-secondary hover:bg-ghost-hover hover:text-text",
        className,
      )}
      {...props}
    />
  );
}

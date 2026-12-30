import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";
import { cx } from "../../lib/cx";

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "standard" | "lg";

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-control font-sans text-button leading-[1.2] font-medium whitespace-nowrap transition-colors duration-[120ms] ease-[cubic-bezier(.2,0,0,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:cursor-not-allowed disabled:opacity-[.48] aria-disabled:cursor-not-allowed aria-disabled:opacity-[.48]";

const VARIANT: Record<ButtonVariant, string> = {
  primary:
    "border border-transparent bg-primary-bg text-primary-fg hover:bg-primary-hover",
  secondary:
    "border border-secondary-border bg-secondary-bg text-secondary-fg hover:bg-secondary-hover",
  ghost: "border border-transparent text-text hover:bg-ghost-hover",
};

const SIZE: Record<ButtonSize, string> = {
  standard: "min-h-11 px-4 py-2",
  lg: "min-h-12 px-5 py-2.5",
};

export function buttonClasses({
  variant = "primary",
  size = "standard",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}): string {
  return cx(BASE, VARIANT[variant], SIZE[size], className);
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({
  variant = "primary",
  size = "standard",
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, className })}
      {...props}
    />
  );
}

type ButtonLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children?: ReactNode;
};

export function ButtonLink({
  variant = "primary",
  size = "standard",
  className,
  ...props
}: ButtonLinkProps) {
  return (
    <a className={buttonClasses({ variant, size, className })} {...props} />
  );
}

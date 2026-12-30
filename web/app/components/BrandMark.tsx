import { cx } from "../lib/cx";

interface BrandMarkProps {
  className?: string;
}

/** The Vanilla JS Projects Hub brand mark (96-unit tile with "JS" ink). */
export function BrandMark({ className }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 96 96"
      className={cx("size-8 shrink-0", className)}
      aria-hidden="true"
      focusable="false"
    >
      <rect
        width="96"
        height="96"
        rx="20"
        className="fill-[var(--logo-tile)]"
      />
      <path
        d="M0 20Q0 0 20 0H76Q96 0 96 20V30q0 8-8 8t-8-6q-8 0-8 8v4q0 8-8 8t-8-8v-4q0-8-8-8q-6 10-14 6t-10-6q-6 8-14 4t-8-8z"
        className="fill-[var(--logo-ink)]"
      />
      <rect
        x="2.5"
        y="2.5"
        width="91"
        height="91"
        rx="17.5"
        fill="none"
        strokeWidth="5"
        className="stroke-[var(--logo-tile)]"
      />
      <path
        d="M48 60v17q0 10-14 6M80 62q-15-6-15 5q0 5 7 6q9 1 8 7q-1 9-16 3"
        fill="none"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-[var(--logo-ink)]"
      />
    </svg>
  );
}

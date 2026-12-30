import { cx } from "../lib/cx";

interface BrandMarkProps {
  className?: string;
}

/** The custom "Bracket Cursor" brand mark (24×24 live area on a 32 grid). */
export function BrandMark({ className }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cx("size-8 shrink-0", className)}
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <g
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="square"
        strokeLinejoin="miter"
      >
        <path d="M13 8H8v16h5" />
        <path d="M19 8h5v16h-5" />
      </g>
      <rect x="13" y="13" width="6" height="6" fill="currentColor" />
    </svg>
  );
}

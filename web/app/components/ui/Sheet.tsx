import type { ReactNode, SyntheticEvent } from "react";

interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  triggerLabel: string;
  trigger: ReactNode;
  panelLabel: string;
  children: ReactNode;
  className?: string;
}

/**
 * Right-side sheet built on the native <details> disclosure, so navigation
 * still opens and closes when JavaScript is unavailable.
 */
export function Sheet({
  open,
  onOpenChange,
  triggerLabel,
  trigger,
  panelLabel,
  children,
  className = "",
}: SheetProps) {
  const handleToggle = (event: SyntheticEvent<HTMLDetailsElement>) => {
    onOpenChange(event.currentTarget.open);
  };

  return (
    <details
      open={open}
      onToggle={handleToggle}
      className={`group ${className}`}
    >
      <summary
        aria-label={triggerLabel}
        className="flex size-11 cursor-pointer list-none items-center justify-center rounded-control text-text transition-colors duration-[120ms] ease-[cubic-bezier(.2,0,0,1)] hover:bg-ghost-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring [&::-webkit-details-marker]:hidden"
      >
        {trigger}
      </summary>

      <div
        aria-hidden="true"
        onClick={(event) => {
          const details = event.currentTarget
            .parentElement as HTMLDetailsElement;
          if (details) details.open = false;
          onOpenChange(false);
        }}
        className="fixed inset-0 z-[60] hidden bg-overlay group-open:block motion-safe:animate-[sheet-fade_180ms_cubic-bezier(.2,0,0,1)]"
      />

      <div
        id="mobile-nav-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={panelLabel}
        className="fixed inset-y-0 right-0 z-[70] hidden h-dvh w-full max-w-[360px] flex-col overflow-y-auto rounded-l-card border-l border-line bg-surface-raised p-6 shadow-popover group-open:flex motion-safe:animate-[sheet-slide_180ms_cubic-bezier(.2,0,0,1)]"
      >
        {children}
      </div>
    </details>
  );
}

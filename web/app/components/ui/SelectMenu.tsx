import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { Check, ChevronDown } from "lucide-react";
import { cx } from "../../lib/cx";

export interface SelectOption {
  value: string;
  label: string;
  count?: number;
}

interface SelectMenuProps {
  label: string;
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
  triggerId?: string;
}

/** Accessible single-select menu with roving focus and Escape/outside close. */
export function SelectMenu({
  label,
  options,
  value,
  onChange,
  className,
  triggerId,
}: SelectMenuProps) {
  const generatedId = useId();
  const menuId = `${triggerId ?? generatedId}-menu`;
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const selected = options[selectedIndex];

  const close = (returnFocus = true) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  };

  const openMenu = () => {
    setActiveIndex(selectedIndex);
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    optionRefs.current[activeIndex]?.focus();

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open, activeIndex]);

  const handleTriggerKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
  ) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      openMenu();
    }
  };

  const handleMenuKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const count = options.length;
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "Tab") {
      setOpen(false);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % count);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + count) % count);
    } else if (event.key === "Home") {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setActiveIndex(count - 1);
    }
  };

  return (
    <div ref={rootRef} className={cx("relative", className)}>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={handleTriggerKeyDown}
        className="flex h-12 w-full items-center justify-between gap-3 rounded-control border border-control-border bg-surface px-4 text-label font-medium text-text transition-colors duration-[120ms] ease-[cubic-bezier(.2,0,0,1)] hover:border-control-border-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
      >
        <span className="flex min-w-0 items-center gap-2">
          <span className="text-text-muted">{label}</span>
          <span className="truncate">{selected?.label ?? "All"}</span>
        </span>
        <ChevronDown
          className={cx(
            "size-4 shrink-0 text-text-secondary transition-transform duration-[120ms] ease-[cubic-bezier(.2,0,0,1)]",
            open && "rotate-180",
          )}
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          id={menuId}
          role="menu"
          aria-label={label}
          onKeyDown={handleMenuKeyDown}
          className="absolute top-full right-0 z-50 mt-2 max-h-80 w-60 overflow-y-auto rounded-card border border-line bg-surface-raised p-1 shadow-popover"
        >
          {options.map((option, index) => {
            const active = option.value === value;
            return (
              <button
                key={option.value}
                ref={(node) => {
                  optionRefs.current[index] = node;
                }}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                tabIndex={index === activeIndex ? 0 : -1}
                onClick={() => {
                  onChange(option.value);
                  close();
                }}
                onMouseEnter={() => setActiveIndex(index)}
                className={cx(
                  "flex min-h-11 w-full items-center justify-between gap-3 rounded-control px-3 text-left text-label transition-colors duration-[120ms] ease-[cubic-bezier(.2,0,0,1)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus-ring",
                  active
                    ? "bg-primary-bg text-primary-fg"
                    : "text-text hover:bg-ghost-hover",
                )}
              >
                <span className="flex items-center gap-2">
                  {active ? (
                    <Check
                      className="size-4 shrink-0"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  ) : null}
                  {option.label}
                </span>
                {typeof option.count === "number" ? (
                  <span
                    className={cx(
                      "font-mono text-[0.75rem] tabular-nums",
                      active ? "text-primary-fg/80" : "text-text-muted",
                    )}
                  >
                    {option.count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

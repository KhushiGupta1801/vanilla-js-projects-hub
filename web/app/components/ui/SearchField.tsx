import type { Ref } from "react";
import { Search, X } from "lucide-react";
import { IconButton } from "./IconButton";

interface SearchFieldProps {
  id: string;
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  inputRef?: Ref<HTMLInputElement>;
  describedBy?: string;
  controls?: string;
}

export function SearchField({
  id,
  label,
  placeholder,
  value,
  onChange,
  onClear,
  inputRef,
  describedBy,
  controls,
}: SearchFieldProps) {
  return (
    <div className="relative min-w-0 flex-1">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Search
        className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-text-muted"
        strokeWidth={1.75}
        aria-hidden="true"
      />
      <input
        id={id}
        ref={inputRef}
        type="search"
        value={value}
        placeholder={placeholder}
        aria-describedby={describedBy}
        aria-controls={controls}
        onChange={(event) => onChange(event.target.value)}
        className="h-12 w-full rounded-control border border-control-border bg-surface pr-14 pl-11 text-body text-text transition-colors duration-[120ms] ease-[cubic-bezier(.2,0,0,1)] placeholder:text-text-muted hover:border-control-border-hover focus-visible:border-focus-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring [&::-webkit-search-cancel-button]:hidden"
      />
      {value.length > 0 ? (
        <IconButton
          aria-label="Clear search"
          title="Clear search"
          onClick={onClear}
          className="absolute top-1/2 right-1 -translate-y-1/2"
        >
          <X className="size-4" strokeWidth={1.75} aria-hidden="true" />
        </IconButton>
      ) : null}
    </div>
  );
}

"use client";

import { Search, X } from "lucide-react";
import { useRef, type ReactNode, type Ref } from "react";
import { cn } from "@/lib/utils";
import type { InputProps } from "./input";
import { fieldBase } from "./styles";

export interface SearchInputProps extends Omit<InputProps, "type" | "value" | "onChange" | "invalid"> {
  value: string;
  onValueChange: (value: string) => void;
  /** Accessible label (also the default placeholder). */
  label?: string;
  /** Hint shown on the right when empty, e.g. <Kbd>⌘K</Kbd>. */
  shortcut?: ReactNode;
  containerClassName?: string;
  ref?: Ref<HTMLInputElement>;
}

export function SearchInput({
  value,
  onValueChange,
  label = "Search",
  placeholder,
  shortcut,
  className,
  containerClassName,
  ref,
  onKeyDown,
  ...props
}: SearchInputProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const setRef = (node: HTMLInputElement | null) => {
    inputRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };

  return (
    <div className={cn("relative", containerClassName)}>
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      <input
        ref={setRef}
        {...props}
        type="search"
        aria-label={label}
        placeholder={placeholder ?? `${label}…`}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape" && value) {
            event.stopPropagation();
            event.preventDefault();
            onValueChange("");
          }
          onKeyDown?.(event);
        }}
        className={cn(fieldBase, "h-10 pr-9 pl-9 [&::-webkit-search-cancel-button]:appearance-none", className)}
      />
      {value ? (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            onValueChange("");
            inputRef.current?.focus();
          }}
          className="absolute top-1/2 right-2 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      ) : (
        shortcut && <span className="pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 sm:inline-flex">{shortcut}</span>
      )}
    </div>
  );
}

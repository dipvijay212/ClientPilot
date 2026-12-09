"use client";

import { CornerDownLeft, FileSearch, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useState, type KeyboardEvent } from "react";
import { Kbd } from "@/components/ui/kbd";
import { Modal } from "@/components/ui/modal";
import { SearchInput } from "@/components/ui/search-input";
import { navigationGroups } from "@/config";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/store/ui.store";

interface SearchResult {
  href: string;
  title: string;
  description: string;
  group: string;
  icon: (typeof navigationGroups)[number]["items"][number]["icon"];
}

const ALL_RESULTS: SearchResult[] = navigationGroups.flatMap((group) =>
  group.items.map((item) => ({ href: item.href, title: item.title, description: item.description, group: group.title, icon: item.icon })),
);

/** Header trigger for the global search palette. */
export function GlobalSearchTrigger() {
  const setOpen = useUiStore((state) => state.setSearchOpen);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "hidden h-9 w-full max-w-sm items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm text-muted-foreground transition-colors md:flex",
          "hover:border-input hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
        )}
      >
        <Search className="size-4" aria-hidden="true" />
        <span className="flex-1 text-left">Search…</span>
        <span className="flex items-center gap-0.5" aria-hidden="true">
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </span>
        <span className="sr-only">(Command or Control + K)</span>
      </button>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search"
        className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary md:hidden"
      >
        <Search className="size-[18px]" aria-hidden="true" />
      </button>
    </>
  );
}

/**
 * Command palette (⌘K / Ctrl+K). Searches pages for now; entity search
 * (leads, clients, invoices…) plugs in here once those modules exist.
 */
export function GlobalSearch() {
  const router = useRouter();
  const open = useUiStore((state) => state.searchOpen);
  const setOpen = useUiStore((state) => state.setSearchOpen);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const listboxId = useId();

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(!useUiStore.getState().searchOpen);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setOpen]);

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return ALL_RESULTS;
    return ALL_RESULTS.filter((result) =>
      [result.title, result.description, result.group].some((value) => value.toLowerCase().includes(term)),
    );
  }, [query]);

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) {
      setQuery("");
      setActiveIndex(0);
    }
  };

  const go = (result: SearchResult | undefined) => {
    if (!result) return;
    onOpenChange(false);
    router.push(result.href);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + results.length) % results.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      go(results[activeIndex]);
    }
  };

  const optionId = (index: number) => `${listboxId}-option-${index}`;
  const safeIndex = Math.min(activeIndex, Math.max(results.length - 1, 0));

  return (
    <Modal open={open} onOpenChange={onOpenChange} title="Search" hideHeader size="lg" className="mt-[12vh] mb-auto">
      <div className="border-b border-border p-3">
        <SearchInput
          data-autofocus
          value={query}
          onValueChange={(value) => {
            setQuery(value);
            setActiveIndex(0);
          }}
          label="Search pages"
          placeholder="Search pages and actions…"
          role="combobox"
          aria-expanded={results.length > 0}
          aria-controls={listboxId}
          aria-activedescendant={results.length > 0 ? optionId(safeIndex) : undefined}
          aria-autocomplete="list"
          onKeyDown={onKeyDown}
          className="border-transparent bg-transparent shadow-none focus-visible:border-transparent focus-visible:ring-0"
        />
      </div>

      <div className="scrollbar-thin max-h-[50dvh] overflow-y-auto p-2">
        {results.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-4 py-10 text-center text-sm text-muted-foreground">
            <FileSearch className="size-6" aria-hidden="true" />
            No results for “{query}”
          </div>
        ) : (
          <ul id={listboxId} role="listbox" aria-label="Search results" className="flex flex-col gap-0.5">
            {results.map((result, index) => {
              const Icon = result.icon;
              const active = index === safeIndex;
              return (
                <li
                  key={result.href}
                  id={optionId(index)}
                  role="option"
                  aria-selected={active}
                  onPointerMove={() => setActiveIndex(index)}
                  onClick={() => go(result)}
                  className={cn("flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5", active && "bg-muted")}
                >
                  <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-card text-muted-foreground">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-foreground">{result.title}</span>
                    <span className="block truncate text-xs text-muted-foreground">{result.description}</span>
                  </span>
                  <span className="hidden text-xs text-muted-foreground sm:block">{result.group}</span>
                  {active && <CornerDownLeft className="size-3.5 text-muted-foreground" aria-hidden="true" />}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="flex items-center gap-4 border-t border-border bg-muted/40 px-4 py-2.5 text-xs text-muted-foreground">
        <span className="flex items-center gap-1"><Kbd>↑</Kbd><Kbd>↓</Kbd> navigate</span>
        <span className="flex items-center gap-1"><Kbd>↵</Kbd> open</span>
        <span className="flex items-center gap-1"><Kbd>esc</Kbd> close</span>
      </div>
    </Modal>
  );
}

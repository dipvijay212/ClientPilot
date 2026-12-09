"use client";

import { Check, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { SearchProgress, SearchStage } from "../types";

const STAGES: { id: SearchStage; label: string }[] = [
  { id: "query", label: "Build query" },
  { id: "fetch", label: "Find businesses" },
  { id: "normalize", label: "Normalize records" },
  { id: "verify", label: "Check websites" },
  { id: "score", label: "Score & rank" },
];

export function SearchProgressPanel({ progress, onCancel }: { progress: SearchProgress; onCancel: () => void }) {
  const currentIndex = STAGES.findIndex((stage) => stage.id === progress.stage);

  return (
    <Card as="section" aria-labelledby="lead-search-progress-title">
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h2 id="lead-search-progress-title" className="flex items-center gap-2 text-base font-semibold">
              <Loader2 className="size-4 animate-spin text-primary motion-reduce:animate-none" aria-hidden="true" />
              Searching for businesses…
            </h2>
            <p className="mt-1 text-sm text-muted-foreground" aria-live="polite">
              {progress.message}
              {progress.found > 0 && ` · ${progress.found} records found`}
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={onCancel}>
            <X className="size-4" aria-hidden="true" />
            Cancel search
          </Button>
        </div>

        <div
          role="progressbar"
          aria-label="Search progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress.percent}
          className="h-2 overflow-hidden rounded-full bg-muted"
        >
          <div className="h-full rounded-full bg-primary transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${progress.percent}%` }} />
        </div>

        <ol className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-5">
          {STAGES.map((stage, index) => {
            const done = index < currentIndex || progress.percent >= 100;
            const active = index === currentIndex && !done;
            return (
              <li
                key={stage.id}
                aria-current={active ? "step" : undefined}
                className={cn("flex items-center gap-1.5", done || active ? "text-foreground" : "text-muted-foreground")}
              >
                <span
                  className={cn(
                    "inline-flex size-4 items-center justify-center rounded-full border",
                    done ? "border-primary bg-primary text-primary-foreground" : active ? "border-primary" : "border-border",
                  )}
                  aria-hidden="true"
                >
                  {done && <Check className="size-3" strokeWidth={3} />}
                  {active && <span className="size-1.5 rounded-full bg-primary" />}
                </span>
                {stage.label}
                <span className="sr-only">{done ? "(done)" : active ? "(in progress)" : "(pending)"}</span>
              </li>
            );
          })}
        </ol>
      </CardContent>
    </Card>
  );
}

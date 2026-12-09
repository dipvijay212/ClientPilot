/** Shared class recipes so every form control looks and behaves the same. */
export const fieldBase =
  "w-full rounded-lg border border-input bg-card text-sm text-foreground shadow-xs transition-[border-color,box-shadow] " +
  "placeholder:text-muted-foreground " +
  "focus-visible:border-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/20 " +
  "disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60";

export const fieldInvalid =
  "border-danger focus-visible:border-danger focus-visible:ring-danger/20";

export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

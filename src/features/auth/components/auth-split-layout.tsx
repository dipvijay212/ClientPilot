import { Bot, FilePen, Radar, Receipt, ShieldCheck, Sparkles, SquareKanban } from "lucide-react";
import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { appConfig } from "@/config";

const BENEFITS = [
  { icon: Radar, title: "Find clients who need you", text: "Discover local businesses with outdated or slow websites." },
  { icon: FilePen, title: "Proposals in minutes", text: "AI-drafted, personalised proposals and outreach." },
  { icon: SquareKanban, title: "Pipeline on autopilot", text: "Follow-ups and next steps so no deal goes cold." },
  { icon: Receipt, title: "Get paid faster", text: "Projects, invoices and payments in one place." },
] as const;

/** Split-screen frame for login and password pages. */
export function AuthSplitLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <aside className="relative hidden overflow-hidden bg-[#312e81] text-white lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,#4f46e5_0%,transparent_55%),radial-gradient(circle_at_90%_90%,#7c3aed_0%,transparent_50%)] opacity-90" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 [background-image:linear-gradient(rgb(255_255_255/0.05)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.05)_1px,transparent_1px)] [background-size:40px_40px]" />

        <div className="relative flex items-center gap-2.5">
          <span className="inline-flex size-10 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25 backdrop-blur">
            <Sparkles className="size-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-semibold tracking-tight">{appConfig.name}</span>
        </div>

        <div className="relative max-w-lg">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium ring-1 ring-white/20">
            <Bot className="size-3.5" aria-hidden="true" />
            Your AI sales co-pilot
          </p>
          <h2 className="mt-5 text-4xl leading-tight font-semibold tracking-tight xl:text-[2.75rem]">
            Win better clients. Spend less time selling.
          </h2>
          <p className="mt-4 text-base text-indigo-100/90">
            Built for freelance web developers: from finding the lead to getting the invoice paid.
          </p>

          <ul className="mt-10 grid gap-5 sm:grid-cols-2">
            {BENEFITS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-3">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/15">
                  <Icon className="size-[18px]" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-semibold">{title}</span>
                  <span className="mt-0.5 block text-sm text-indigo-100/80">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative flex items-center gap-2 text-sm text-indigo-100/80">
          <ShieldCheck className="size-4" aria-hidden="true" />
          Single-admin workspace. Your data stays yours.
        </p>
      </aside>

      <div className="flex flex-col">
        <header className="flex items-center justify-between gap-3 px-6 pt-6 sm:px-10">
          <span className="flex items-center gap-2 lg:invisible">
            <span className="inline-flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Sparkles className="size-[18px]" aria-hidden="true" />
            </span>
            <span className="font-semibold tracking-tight">{appConfig.name}</span>
          </span>
          <div className="flex items-center gap-3">
            {appConfig.api.useMock && (
              <Badge tone="warning" dot>
                Demo mode
              </Badge>
            )}
            <ThemeToggle />
          </div>
        </header>

        <main id="main-content" className="flex flex-1 items-center justify-center px-6 py-10 sm:px-10">
          <div className="w-full max-w-[400px]">{children}</div>
        </main>
      </div>
    </div>
  );
}

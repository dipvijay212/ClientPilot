import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Badge, buttonStyles, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui";
import { appConfig, mainNavigation } from "@/config";

const INITIALIZED = [
  "Next.js App Router + TypeScript strict mode",
  "Tailwind CSS v4 with light and dark themes",
  "Typed domain models and centralized config",
  "Mock data layer backed by localStorage",
  "Repository abstraction ready for a real API",
];

export default function HomePage() {
  return (
    <>
      <header className="border-b border-border bg-card/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <span className="inline-flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Sparkles className="size-5" aria-hidden="true" />
            </span>
            <span className="text-lg font-semibold">{appConfig.name}</span>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <section aria-labelledby="hero-heading" className="max-w-3xl">
          <Badge tone="primary">v{appConfig.version} · Project initialized</Badge>
          <h1 id="hero-heading" className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Win clients, run your pipeline and get paid — in one place.
          </h1>
          <p className="mt-4 text-base text-muted-foreground sm:text-lg">{appConfig.description}</p>
          <Link href="/dashboard" className={buttonStyles({ size: "lg", className: "mt-6" })}>
            Open dashboard
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </section>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>Foundation ready</CardTitle>
              <CardDescription>What this step set up.</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="flex flex-col gap-3">
                {INITIALIZED.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <section aria-labelledby="modules-heading" className="lg:col-span-2">
            <h2 id="modules-heading" className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Planned modules
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {mainNavigation.map(({ title, href, description, icon: Icon, enabled }) => (
                <li key={href}>
                  <Link href={href} className="block h-full rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                  <Card className="h-full transition-colors hover:border-primary/40">
                    <CardContent className="flex items-start gap-3">
                      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-primary">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-medium">{title}</h3>
                          <Badge tone={enabled ? "success" : "neutral"}>{enabled ? "Live" : "Coming soon"}</Badge>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
                      </div>
                    </CardContent>
                  </Card>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>

      <footer className="border-t border-border py-6 text-center text-sm text-muted-foreground">
        {appConfig.name} · Frontend preview with mock data
      </footer>
    </>
  );
}

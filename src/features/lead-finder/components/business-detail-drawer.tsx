"use client";

import { ArrowRight, Info, Save } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Alert } from "@/components/ui/alert";
import { Button, buttonStyles } from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { SimulatedBadge } from "@/components/ui/simulated-badge";
import { formatDate } from "@/lib/utils";
import { CATEGORY_LABELS, PROVIDER_LABELS, SERVICE_LABELS, WEBSITE_QUALITY_LABELS } from "../constants";
import type { AnnotatedBusiness } from "../types";
import { NotListed, WebsiteLink } from "./business-contact";
import { ScoreBadge, WebsiteStatusBadge } from "./lead-badges";

export interface BusinessDetailDrawerProps {
  business: AnnotatedBusiness | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (business: AnnotatedBusiness, options: { allowDuplicate: boolean }) => void;
  saving: boolean;
  simulated: boolean;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{title}</h3>
      {children}
    </section>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[8rem_1fr] gap-3 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  );
}

export function BusinessDetailDrawer({ business, open, onOpenChange, onSave, saving, simulated }: BusinessDetailDrawerProps) {
  const duplicate = business?.duplicate;
  const alreadySaved = duplicate?.kind === "lead" && duplicate.sameRecord;

  const footer = business && (
    <>
      <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
        Close
      </Button>
      {alreadySaved ? (
        <Link href="/leads" className={buttonStyles({ size: "sm" })}>
          View in leads
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      ) : (
        <Button size="sm" loading={saving} onClick={() => onSave(business, { allowDuplicate: Boolean(duplicate) })} data-autofocus>
          {!saving && <Save className="size-4" aria-hidden="true" />}
          {duplicate ? "Save anyway" : "Save lead"}
        </Button>
      )}
    </>
  );

  return (
    <Drawer open={open} onOpenChange={onOpenChange} size="lg" title={business?.name ?? "Business details"} description={business ? CATEGORY_LABELS[business.category] : undefined} footer={footer}>
      {business && (
        <div className="flex flex-col gap-6">
          {duplicate && (
            <Alert tone={alreadySaved ? "success" : "warning"} title={alreadySaved ? "Already saved" : "Possible duplicate"}>
              {duplicate.kind === "lead"
                ? `Matches the saved lead “${duplicate.name}”: ${duplicate.reason.toLowerCase()}.`
                : `Matches “${duplicate.name}” earlier in these results: ${duplicate.reason.toLowerCase()}.`}
            </Alert>
          )}

          <Section title="Lead score">
            <div className="flex items-center gap-3">
              <ScoreBadge score={business.score} className="px-3 py-1 text-sm" />
              <p className="text-sm text-muted-foreground">
                Recommended: <span className="font-medium text-foreground">{SERVICE_LABELS[business.recommendedService]}</span>
              </p>
            </div>
            <p className="text-sm">{business.recommendationReason}</p>
            <table className="w-full text-sm">
              <caption className="sr-only">Score breakdown</caption>
              <tbody className="divide-y divide-border">
                {business.scoreFactors.map((factor) => (
                  <tr key={factor.label}>
                    <th scope="row" className="py-1.5 pr-3 text-left font-normal text-muted-foreground">
                      {factor.label}
                    </th>
                    <td className="py-1.5 text-right font-medium tabular-nums">{factor.points > 0 ? `+${factor.points}` : factor.points}</td>
                  </tr>
                ))}
                <tr>
                  <th scope="row" className="py-1.5 pr-3 text-left font-medium">
                    Total (capped 0–100)
                  </th>
                  <td className="py-1.5 text-right font-semibold tabular-nums">{business.score}</td>
                </tr>
              </tbody>
            </table>
            {business.serviceFit.length > 1 && (
              <p className="text-xs text-muted-foreground">Also a fit for: {business.serviceFit.filter((service) => service !== business.recommendedService).map((service) => SERVICE_LABELS[service]).join(", ")}</p>
            )}
          </Section>

          <Section title="Contact">
            <dl className="flex flex-col gap-2">
              <Row label="Website">{business.website ? <WebsiteLink url={business.website} /> : <NotListed label="Not listed in source" />}</Row>
              <Row label="Verification">
                <WebsiteStatusBadge status={business.websiteStatus} hasWebsite={Boolean(business.website)} />
              </Row>
              <Row label="Website quality">{WEBSITE_QUALITY_LABELS[business.websiteQuality]}</Row>
              <Row label="Public email">{business.email ?? <NotListed />}</Row>
              <Row label="Business phone">{business.phone ?? <NotListed />}</Row>
            </dl>
            {!business.website && (
              <Alert tone="info" icon={Info}>
                The source has no website for this business. That does not mean it has none. Search for it before pitching a new website.
              </Alert>
            )}
          </Section>

          <Section title="Location">
            <dl className="flex flex-col gap-2">
              {business.location.street && <Row label="Street">{business.location.street}</Row>}
              <Row label="City">{business.location.city}</Row>
              <Row label="State / region">{business.location.state}</Row>
              {business.location.postcode && <Row label="Postcode">{business.location.postcode}</Row>}
              <Row label="Country">{business.location.country}</Row>
            </dl>
          </Section>

          <Section title="Source">
            <dl className="flex flex-col gap-2">
              <Row label="Data source">
                <span className="inline-flex flex-wrap items-center gap-2">
                  {PROVIDER_LABELS[business.provider]}
                  {simulated && <SimulatedBadge label="Fictional record" title="Generated in demo mode. Not a real business." />}
                </span>
              </Row>
              <Row label="Record">
                <code className="rounded bg-muted px-1.5 py-0.5 text-xs">{business.externalId}</code>
              </Row>
              <Row label="Discovered">{formatDate(business.discoveredAt, "MMM d, yyyy h:mm a")}</Row>
              {business.websiteCheckedAt && <Row label="Website checked">{formatDate(business.websiteCheckedAt, "MMM d, yyyy h:mm a")}{simulated && " (simulated)"}</Row>}
            </dl>
            <details className="rounded-lg border border-border">
              <summary className="cursor-pointer px-3 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-primary">Source tags</summary>
              <dl className="grid gap-1 border-t border-border px-3 py-2 font-mono text-xs">
                {Object.entries(business.sourceTags).map(([key, value]) => (
                  <div key={key} className="grid grid-cols-[9rem_1fr] gap-2">
                    <dt className="text-muted-foreground">{key}</dt>
                    <dd className="break-all">{value}</dd>
                  </div>
                ))}
              </dl>
            </details>
          </Section>
        </div>
      )}
    </Drawer>
  );
}

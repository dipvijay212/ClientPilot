/**
 * Generated, deterministic mock dataset (~12 months of activity for a busy
 * freelance web developer). Records are derived from each other so the
 * dashboard's numbers agree: won leads become clients, clients get projects,
 * projects get invoices, proposals follow lead stages.
 */
import type {
  AiJob,
  AutomationRun,
  Client,
  InboxMessage,
  Invoice,
  Lead,
  LeadSource,
  LeadStatus,
  Meeting,
  Project,
  ProjectStatus,
  Proposal,
} from "@/types";
import { addDays, createRng, daysAgo, daysAhead, hoursAgo, isAfterAnchor, notAfterAnchor } from "../factory";

const rng = createRng(20261209);

const FIRST_NAMES = ["Olivia", "Liam", "Amara", "Noah", "Mei", "Lucas", "Isabella", "Mateo", "Zara", "Ethan", "Chloe", "Arjun", "Sophie", "Kenji", "Nadia", "Oscar", "Leila", "Samuel", "Grace", "Diego", "Ines", "Felix", "Hana", "Jonah", "Ava", "Rohan", "Elena", "Theo", "Maya", "Victor"];
const LAST_NAMES = ["Bennett", "Kowalski", "Nguyen", "Okoye", "Fischer", "Silva", "Hughes", "Mehta", "Laurent", "Tanaka", "Moreau", "Haddad", "Novak", "Reyes", "Lindqvist", "Brooks", "Sato", "Costa", "Ibrahim", "Walsh"];
const BUSINESS_WORDS = ["Harbor", "Maple", "Summit", "Bluebird", "Copper", "Evergreen", "Northstar", "Willow", "Granite", "Sunrise", "Lakeside", "Juniper", "Atlas", "Cedar", "Riverstone", "Brightside", "Oakline", "Silverleaf"];
const BUSINESS_TYPES = [
  { type: "Dental Studio", industry: "Healthcare", service: ["Website redesign", "Online booking"] },
  { type: "Bakery", industry: "Food & beverage", service: ["Online ordering", "Website redesign"] },
  { type: "Fitness Club", industry: "Fitness", service: ["Membership portal", "Booking system"] },
  { type: "Law Group", industry: "Legal", service: ["Corporate website", "SEO"] },
  { type: "Realty", industry: "Real estate", service: ["Property listings", "Lead capture"] },
  { type: "Coffee Roasters", industry: "E-commerce", service: ["Shopify store", "Subscriptions"] },
  { type: "Physio Clinic", industry: "Healthcare", service: ["Online booking", "SEO"] },
  { type: "Architects", industry: "Professional services", service: ["Portfolio site"] },
  { type: "Pet Spa", industry: "Local services", service: ["Booking system", "Website redesign"] },
  { type: "Yoga Studio", industry: "Fitness", service: ["Class schedule", "Payments"] },
  { type: "Accounting", industry: "Finance", service: ["Client portal", "Corporate website"] },
  { type: "Boutique Hotel", industry: "Hospitality", service: ["Direct booking", "Multilingual site"] },
] as const;
const COUNTRIES = [
  { country: "United States", cities: ["Austin", "Denver", "Portland", "Chicago"] },
  { country: "United Kingdom", cities: ["London", "Manchester", "Bristol"] },
  { country: "Canada", cities: ["Toronto", "Vancouver"] },
  { country: "Australia", cities: ["Sydney", "Melbourne"] },
  { country: "Germany", cities: ["Berlin", "Munich"] },
  { country: "India", cities: ["Ahmedabad", "Bengaluru", "Pune"] },
] as const;

const SOURCE_WEIGHTS: readonly (readonly [LeadSource, number])[] = [
  ["linkedin", 30], ["website", 22], ["referral", 18], ["upwork", 14], ["cold_outreach", 12], ["other", 4],
];

const slug = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "");
const pad = (value: number) => String(value).padStart(3, "0");

/** Older leads are further along (or closed); recent leads are mostly early-stage. */
function statusForAge(age: number): LeadStatus {
  if (age < 3) return rng.weighted([["new", 55], ["researching", 25], ["qualified", 20]]);
  if (age < 14)
    return rng.weighted([["new", 10], ["researching", 10], ["qualified", 12], ["proposal_ready", 8], ["contacted", 25], ["replied", 12], ["interested", 15], ["meeting_scheduled", 5], ["rejected", 3]]);
  if (age < 30)
    return rng.weighted([["contacted", 12], ["replied", 8], ["interested", 12], ["meeting_scheduled", 10], ["negotiation", 20], ["converted", 10], ["rejected", 12], ["do_not_contact", 2]]);
  if (age < 120)
    return rng.weighted([["contacted", 5], ["interested", 5], ["meeting_scheduled", 4], ["negotiation", 10], ["converted", 40], ["rejected", 24], ["inactive", 8], ["do_not_contact", 2]]);
  return rng.weighted([["contacted", 4], ["interested", 3], ["negotiation", 4], ["converted", 32], ["rejected", 38], ["inactive", 15], ["do_not_contact", 3]]);
}

const SCORE_RANGE: Record<LeadStatus, [number, number]> = {
  new: [35, 75], researching: [35, 75], qualified: [55, 88], proposal_ready: [60, 90], contacted: [40, 78],
  replied: [50, 82], interested: [55, 85], meeting_scheduled: [62, 90], negotiation: [70, 95],
  converted: [80, 98], rejected: [10, 45], inactive: [10, 40], do_not_contact: [5, 30],
};

const OPEN_STATUSES: readonly LeadStatus[] = ["qualified", "proposal_ready", "contacted", "replied", "interested", "meeting_scheduled", "negotiation"];

function priorityForScore(score: number): Lead["priority"] {
  if (score >= 88) return "urgent";
  if (score >= 72) return "high";
  if (score >= 45) return "medium";
  return "low";
}

// ---------------------------------------------------------------- Leads
const generatedLeads: Lead[] = [];
const LEAD_COUNT = 150;
const usedCompanies = new Set<string>(["Peak Fitness Studios", "Weber & Partners Law", "Spice Route Kitchens", "Carter Photography", "Becker Logistics", "Lotus Wellness Spa"]);
for (let index = 0; index < LEAD_COUNT; index += 1) {
  // Skew towards recent dates (the business is growing).
  const age = index < 4 ? 0 : Math.floor(364 * rng.next() ** 1.35);
  const first = rng.pick(FIRST_NAMES);
  const last = rng.pick(LAST_NAMES);
  const business = rng.pick(BUSINESS_TYPES);
  // Unique names: two leads must never share a business name (and therefore a website).
  let company = `${rng.pick(BUSINESS_WORDS)} ${business.type}`;
  for (let attempt = 0; usedCompanies.has(company); attempt += 1) {
    company = attempt < 20 ? `${rng.pick(BUSINESS_WORDS)} ${business.type}` : `${rng.pick(BUSINESS_WORDS)} ${business.type} ${index}`;
  }
  usedCompanies.add(company);
  const place = rng.pick(COUNTRIES);
  const status = statusForAge(age);
  const [minScore, maxScore] = SCORE_RANGE[status];
  const score = rng.int(minScore, maxScore);
  const service = rng.pick(business.service);
  const createdAt = age === 0 ? daysAgo(0, rng.int(6, 10), rng.int(0, 59)) : daysAgo(age, rng.int(7, 18), rng.int(0, 59));
  const open = OPEN_STATUSES.includes(status);
  const contacted = !["new", "researching", "qualified", "proposal_ready"].includes(status);
  const lastContactedAt = !contacted ? undefined : notAfterAnchor(addDays(createdAt, rng.int(1, Math.max(1, Math.min(age, 20)))));

  generatedLeads.push({
    id: `led_${pad(100 + index)}`,
    name: `${first} ${last}`,
    company,
    contact: { email: `${first.toLowerCase()}@${slug(company)}.example`, website: `https://${slug(company)}.example`, ...(index < 40 ? { phone: `+1 555-01${String(index).padStart(2, "0")}` } : {}) },
    address: { street: `${10 + index} ${rng.pick(["Market Street", "King Street", "Park Avenue", "Mill Lane"])}`, city: rng.pick(place.cities), country: place.country },
    industry: business.industry,
    status,
    source: rng.weighted(SOURCE_WEIGHTS),
    score,
    priority: priorityForScore(score),
    estimatedValue: { amount: rng.int(12, 120) * 100, currency: "USD" },
    recommendedService: service,
    serviceInterest: [service],
    contactEligibility: status === "do_not_contact" ? "not_eligible" : "eligible",
    lastContactedAt,
    nextFollowUpAt: open ? daysAhead(rng.int(-4, 12), rng.int(9, 16)) : undefined,
    tags: rng.chance(0.2) ? ["hot"] : [],
    createdAt,
    updatedAt: lastContactedAt ?? createdAt,
  });
}

// ---------------------------------------------------------------- Clients (from won leads)
const generatedClients: Client[] = [];
generatedLeads
  .filter((lead) => lead.status === "converted")
  .forEach((lead) => {
    const createdAt = addDays(lead.createdAt, rng.int(7, 30));
    // A conversion "in the future" hasn't happened yet: the lead is still at the proposal stage.
    if (isAfterAnchor(createdAt)) {
      lead.status = "negotiation";
      lead.nextFollowUpAt = daysAhead(rng.int(0, 7), rng.int(9, 16));
      return;
    }
    const id = `cli_${pad(100 + generatedClients.length)}`;
    lead.convertedClientId = id;
    const business = BUSINESS_TYPES.find((entry) => lead.company.endsWith(entry.type));
    generatedClients.push({
      id,
      name: lead.name,
      company: lead.company,
      contact: lead.contact,
      address: { city: lead.address?.city, country: lead.address?.country ?? "United States" },
      status: rng.chance(0.85) ? "active" : "inactive",
      industry: business?.industry ?? "Local services",
      lifetimeValue: { amount: 0, currency: "USD" },
      tags: [],
      createdAt,
      updatedAt: createdAt,
    });
  });

// ---------------------------------------------------------------- Projects & invoices
const generatedProjects: Project[] = [];
const generatedInvoices: Invoice[] = [];
let invoiceNumber = 1;

function projectStatusForAge(age: number): ProjectStatus {
  if (age < 10) return rng.weighted([["planning", 60], ["in_progress", 40]]);
  if (age < 50) return rng.weighted([["in_progress", 65], ["review", 25], ["on_hold", 10]]);
  if (age < 90) return rng.weighted([["in_progress", 20], ["review", 20], ["completed", 55], ["on_hold", 5]]);
  return "completed";
}

generatedClients.forEach((client, index) => {
  const age = Math.round((Date.parse(daysAgo(0, 12)) - Date.parse(client.createdAt)) / 86_400_000);
  const status = projectStatusForAge(age);
  const budget = rng.int(18, 140) * 100;
  const startDate = addDays(client.createdAt, rng.int(2, 7));
  const durationDays = rng.int(25, 70);
  const progress =
    status === "completed" ? 100 : status === "planning" ? rng.int(0, 15) : status === "review" ? rng.int(85, 98) : Math.min(90, Math.max(10, Math.round((age / durationDays) * 100)));
  const project: Project = {
    id: `prj_${pad(100 + index)}`,
    name: `${client.company.split(" ").slice(0, 2).join(" ")} ${rng.pick(["website", "storefront", "booking platform", "portal", "redesign"])}`,
    clientId: client.id,
    status,
    budget: { amount: budget, currency: "USD" },
    progress,
    startDate,
    dueDate: addDays(startDate, durationDays),
    techStack: rng.pick([["Next.js", "Tailwind CSS"], ["Shopify", "Liquid"], ["WordPress", "PHP"], ["Next.js", "Stripe"], ["Astro", "Tailwind CSS"]]),
    createdAt: client.createdAt,
    updatedAt: client.createdAt,
  };
  generatedProjects.push(project);

  // Deposit (50%) on start, balance (50%) on completion or still outstanding.
  const deposit = Math.round(budget / 2);
  const invoice = (stage: "Deposit" | "Final payment", issueDate: string, willPay: boolean, amount: number): Invoice => {
    let paid = willPay;
    const dueDate = addDays(issueDate, 14);
    const candidatePaidAt = addDays(issueDate, rng.int(2, 16));
    // Payment dates in the future mean "not paid yet".
    const paidAt = paid && !isAfterAnchor(candidatePaidAt) ? candidatePaidAt : undefined;
    paid = paidAt !== undefined;
    const overdue = !paid && Date.parse(dueDate) < Date.parse(daysAgo(0, 12));
    return {
      id: `inv_${pad(100 + invoiceNumber)}`,
      number: `INV-2026-${pad(100 + invoiceNumber++)}`,
      clientId: client.id,
      projectId: project.id,
      status: paid ? "paid" : overdue ? "overdue" : "sent",
      currency: "USD",
      lineItems: [{ id: `li_${invoiceNumber}`, description: `${project.name} — ${stage.toLowerCase()}`, quantity: 1, unitPrice: amount }],
      taxRate: 0,
      issueDate,
      dueDate,
      paidAt,
      createdAt: issueDate,
      updatedAt: paidAt ?? issueDate,
    };
  };

  const depositDate = notAfterAnchor(startDate);
  generatedInvoices.push(invoice("Deposit", depositDate, age > 20 || rng.chance(0.6), deposit));
  if (status === "completed" || status === "review") {
    const finalDate = notAfterAnchor(addDays(startDate, durationDays - 3));
    generatedInvoices.push(invoice("Final payment", finalDate, status === "completed" && rng.chance(0.9), budget - deposit));
  }

  client.lifetimeValue = { amount: budget, currency: "USD" };
});

// ---------------------------------------------------------------- Proposals (follow lead stages)
const generatedProposals: Proposal[] = [];
generatedLeads
  .filter((lead) => ["negotiation", "converted"].includes(lead.status) || (lead.status === "rejected" && rng.chance(0.45)))
  .forEach((lead, index) => {
    const sentAt = notAfterAnchor(addDays(lead.createdAt, rng.int(3, 10)));
    const status: Proposal["status"] =
      lead.status === "converted" ? "accepted" : lead.status === "rejected" ? "rejected" : rng.chance(0.55) ? "viewed" : "sent";
    const respondedAt = status === "accepted" || status === "rejected" ? notAfterAnchor(addDays(sentAt, rng.int(2, 9))) : undefined;
    generatedProposals.push({
      id: `pro_${pad(100 + index)}`,
      title: `${lead.serviceInterest[0] ?? "Website"} for ${lead.company}`,
      leadId: lead.id,
      clientId: lead.convertedClientId,
      status,
      value: lead.estimatedValue,
      sentAt,
      respondedAt,
      createdAt: sentAt,
      updatedAt: respondedAt ?? sentAt,
    });
  });

// ---------------------------------------------------------------- Meetings
const openLeads = generatedLeads.filter((lead) => ["interested", "meeting_scheduled", "negotiation"].includes(lead.status));
const generatedMeetings: Meeting[] = Array.from({ length: 12 }, (_, index) => {
  const lead = openLeads[index % Math.max(openLeads.length, 1)];
  const type = rng.pick(["discovery", "proposal_review", "check_in", "project_review"] as const);
  const startAt = daysAhead(index < 3 ? rng.int(-3, -1) : rng.int(0, 14), rng.int(9, 17), rng.pick([0, 30]));
  return {
    id: `mtg_${pad(100 + index)}`,
    title: `${{ discovery: "Discovery call", proposal_review: "Proposal walkthrough", check_in: "Check-in", project_review: "Project review" }[type]} — ${lead?.company ?? "Prospect"}`,
    type,
    startAt,
    durationMinutes: rng.pick([30, 30, 45, 60]),
    location: rng.pick(["google_meet", "zoom", "phone", "google_meet"] as const),
    attendeeName: lead?.name ?? "Prospect",
    company: lead?.company ?? "Prospect",
    related: lead ? { type: "lead", id: lead.id } : undefined,
    createdAt: daysAgo(rng.int(2, 10)),
    updatedAt: daysAgo(1),
  };
});

// ---------------------------------------------------------------- Inbox replies
const REPLIES = [
  { subject: "Re: Quick idea for your website", snippet: "Thanks for reaching out! We've been meaning to update the site. Could we talk next week?", sentiment: "positive" },
  { subject: "Re: Proposal", snippet: "The proposal looks great. Can you split the payment into three milestones?", sentiment: "positive" },
  { subject: "Re: Website audit results", snippet: "Interesting findings on page speed. What would fixing the mobile issues cost?", sentiment: "positive" },
  { subject: "Re: Following up", snippet: "Not the right time for us, maybe in Q2. Please check back then.", sentiment: "neutral" },
  { subject: "Re: Booking system demo", snippet: "Can you send over a couple of examples of similar booking sites you've built?", sentiment: "neutral" },
  { subject: "Re: Quick idea for your website", snippet: "We already work with an agency, thanks.", sentiment: "negative" },
  { subject: "Re: Invoice", snippet: "Payment has been scheduled for Friday. Thanks for the reminder!", sentiment: "positive" },
  { subject: "Re: Staging site", snippet: "Looks good overall, a few small text changes on the About page.", sentiment: "neutral" },
] as const;
const generatedMessages: InboxMessage[] = Array.from({ length: 14 }, (_, index) => {
  const lead = generatedLeads[(index * 7) % generatedLeads.length];
  const reply = REPLIES[index % REPLIES.length];
  if (!lead || !reply) throw new Error("mock data invariant");
  const receivedAt = hoursAgo(index < 4 ? rng.int(1, 20) : rng.int(24, 24 * 25));
  return {
    id: `msg_${pad(100 + index)}`,
    fromName: lead.name,
    fromEmail: lead.contact.email ?? "",
    company: lead.company,
    subject: reply.subject,
    snippet: reply.snippet,
    receivedAt,
    sentiment: reply.sentiment,
    read: index > 3 && rng.chance(0.8),
    related: { type: "lead", id: lead.id },
    createdAt: receivedAt,
    updatedAt: receivedAt,
  };
});

// ---------------------------------------------------------------- AI jobs (simulated)
const AI_TEMPLATES = [
  { agent: "lead_finder", title: (company: string) => `Found new prospect: ${company}`, summary: "Outdated website, no mobile layout, no online booking." },
  { agent: "website_auditor", title: (company: string) => `Audited ${company} website`, summary: "Performance 41/100 · 6 SEO issues · not mobile-friendly." },
  { agent: "proposal_writer", title: (company: string) => `Drafted proposal for ${company}`, summary: "3 packages, from $2,400. Ready for review." },
  { agent: "outreach_writer", title: (company: string) => `Wrote outreach email to ${company}`, summary: "Personalised with audit findings." },
  { agent: "follow_up_assistant", title: (company: string) => `Suggested follow-up for ${company}`, summary: "No reply in 4 days. Draft attached." },
  { agent: "reporting", title: () => "Compiled weekly pipeline report", summary: "Pipeline up 12% week over week." },
] as const;
const generatedAiJobs: AiJob[] = Array.from({ length: 30 }, (_, index) => {
  const template = AI_TEMPLATES[index % AI_TEMPLATES.length];
  const lead = generatedLeads[(index * 11) % generatedLeads.length];
  if (!template || !lead) throw new Error("mock data invariant");
  const createdAt = hoursAgo(index < 4 ? rng.int(0, 1) : rng.int(2, 24 * 40));
  const status = index < 2 ? "queued" : index < 4 ? "running" : rng.chance(0.08) ? "failed" : "completed";
  return {
    id: `job_${pad(100 + index)}`,
    agent: template.agent,
    title: template.title(lead.company),
    status,
    summary: status === "failed" ? "Website could not be reached (timeout)." : status === "completed" ? template.summary : undefined,
    completedAt: status === "completed" || status === "failed" ? addDays(createdAt, 0.01) : undefined,
    related: template.agent === "reporting" ? undefined : { type: "lead", id: lead.id },
    createdAt,
    updatedAt: createdAt,
  };
});

// ---------------------------------------------------------------- Automation runs (simulated)
const AUTOMATIONS = [
  { name: "New lead enrichment", trigger: "event" },
  { name: "Daily follow-up reminders", trigger: "schedule" },
  { name: "Overdue invoice reminder", trigger: "schedule" },
  { name: "Website audit batch", trigger: "schedule" },
  { name: "Weekly pipeline report", trigger: "schedule" },
  { name: "Proposal viewed alert", trigger: "event" },
] as const;
const generatedAutomationRuns: AutomationRun[] = Array.from({ length: 40 }, (_, index) => {
  const automation = AUTOMATIONS[index % AUTOMATIONS.length];
  if (!automation) throw new Error("mock data invariant");
  const startedAt = hoursAgo(rng.int(1, 24 * 45));
  const status = rng.weighted([["success", 84], ["failed", 8], ["skipped", 8]] as const);
  return {
    id: `run_${pad(100 + index)}`,
    automationName: automation.name,
    trigger: automation.trigger,
    status,
    startedAt,
    durationMs: rng.int(400, 48_000),
    itemsProcessed: status === "skipped" ? 0 : rng.int(1, 25),
    error: status === "failed" ? rng.pick(["Gmail API not connected", "Rate limit reached, retry scheduled", "Lead website timed out"]) : undefined,
    createdAt: startedAt,
    updatedAt: startedAt,
  };
});

export const generated = {
  leads: generatedLeads,
  clients: generatedClients,
  projects: generatedProjects,
  invoices: generatedInvoices,
  proposals: generatedProposals,
  meetings: generatedMeetings,
  messages: generatedMessages,
  aiJobs: generatedAiJobs,
  automationRuns: generatedAutomationRuns,
};

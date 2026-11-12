export interface WorkflowLeakOption {
  id: string;
  label: string;
  shortLabel: string;
  weeklyHours: number;
  manualProcess: string;
  automationFix: string;
}

export const WORKFLOW_LEAK_OPTIONS: WorkflowLeakOption[] = [
  {
    id: "lead-routing",
    label: "Manual Lead Copy-Paste (Forms → CRM / Sheets)",
    shortLabel: "Manual Lead Routing",
    weeklyHours: 6,
    manualProcess:
      "Inbound form/demo submissions require manual triage, copy-pasting, or delayed follow-up.",
    automationFix:
      "Event-driven webhook pipeline: Instant Zod validation → CRM upsert → Resend auto-reply + Slack/Discord alert (< 1s).",
  },
  {
    id: "slow-queries",
    label: "Slow DB Queries / Missing Edge Cache",
    shortLabel: "DB & Cache Bottlenecks",
    weeklyHours: 7,
    manualProcess:
      "Origin database is hit repeatedly for read-heavy pages without connection pooling or Redis TTL caching.",
    automationFix:
      "Drizzle ORM indexed queries + Upstash Redis read-through cache with automated tag invalidation.",
  },
  {
    id: "invoice-ops",
    label: "Manual Quotes, Invoices & Status Follow-Ups",
    shortLabel: "Billing & Proposal Ops",
    weeklyHours: 5,
    manualProcess:
      "Team manually prepares proposals, payment links, or reminder emails after discovery calls.",
    automationFix:
      "Automated Stripe/Razorpay checkout links + CRM stage webhooks triggering scoped SOW emails.",
  },
  {
    id: "manual-reporting",
    label: "Manual Weekly Dashboards & CSV Exports",
    shortLabel: "Manual Reporting",
    weeklyHours: 4,
    manualProcess:
      "Founders or ops staff export CSVs every week to reconcile funnel conversion, traffic, or revenue.",
    automationFix:
      "Scheduled Cron API route pushing live KPI snapshots directly to Slack/Email & Notion.",
  },
  {
    id: "support-triage",
    label: "Unautomated Client Onboarding & Ticket Triage",
    shortLabel: "Client Onboarding",
    weeklyHours: 6,
    manualProcess:
      "New clients wait on manual portal provisioning, Slack invites, and checklist sharing.",
    automationFix:
      "Zero-touch onboarding trigger on invoice payment: provisions workspace, tasks, and welcome sequence.",
  },
  {
    id: "ci-deploys",
    label: "Fragile Manual Deploys & Missing Error Alerts",
    shortLabel: "Deploy & Monitoring",
    weeklyHours: 4,
    manualProcess:
      "Regressions and API 500s are discovered by users instead of automated checks and telemetry.",
    automationFix:
      "GitHub Actions CI Lighthouse budgets + Playwright smoke checks + instant runtime error webhooks.",
  },
];

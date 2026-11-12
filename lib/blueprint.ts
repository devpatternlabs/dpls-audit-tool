import type {
  ArchitectureBlueprint,
  ArchitectureLayerComparison,
  BottleneckItem,
  CoreWebVitalsSummary,
  DetectedTechProfile,
  LighthouseCategories,
  RoadmapPhase,
  WorkflowAuditSummary,
  WorkflowRecommendation,
} from "@/types/audit";

import { WORKFLOW_LEAK_OPTIONS } from "@/lib/workflow-options";
export { WORKFLOW_LEAK_OPTIONS };
export type { WorkflowLeakOption } from "@/lib/workflow-options";

function sanitizeTableSlug(domain: string): string {
  const clean = domain
    .replace(/^www\./i, "")
    .split(".")[0]
    .replace(/[^a-zA-Z0-9]/g, "_")
    .toLowerCase();
  return clean && /^[a-z]/.test(clean) ? clean : "app";
}

export function detectTechProfile(params: {
  rawHtml: string;
  headers: Headers;
  robotsOk: boolean;
  sitemapOk: boolean;
  userStack?: string;
  userDatabase?: string;
}): {
  profile: DetectedTechProfile;
  hasNextJs: boolean;
  hasGtmOrAnalytics: boolean;
} {
  const { rawHtml, headers, robotsOk, sitemapOk, userStack, userDatabase } = params;

  const poweredBy = headers.get("x-powered-by");
  const server = headers.get("server") || "";

  let framework = userStack || "Custom Web Application";
  let cmsOrBuilder: string | null = null;

  const hasNextJs =
    rawHtml.includes("/_next/") ||
    rawHtml.includes("__NEXT_DATA__") ||
    /next\.js/i.test(poweredBy || "");

  if (hasNextJs) {
    framework = "Next.js (React)";
  } else if (rawHtml.includes("__remixContext") || rawHtml.includes("remix-run")) {
    framework = "Remix / React Router";
  } else if (rawHtml.includes("/_nuxt/") || rawHtml.includes("__NUXT__")) {
    framework = "Nuxt (Vue)";
  } else if (rawHtml.includes("astro-island") || /content=["']Astro/i.test(rawHtml)) {
    framework = "Astro";
  } else if (rawHtml.includes("/wp-content/") || rawHtml.includes("/wp-includes/")) {
    framework = "WordPress PHP Monolith";
    cmsOrBuilder = "WordPress";
  } else if (rawHtml.includes("cdn.shopify.com") || rawHtml.includes("Shopify.theme")) {
    framework = "Shopify Storefront";
    cmsOrBuilder = "Shopify";
  } else if (rawHtml.includes("data-wf-domain") || rawHtml.includes("website-files.com")) {
    framework = "Webflow";
    cmsOrBuilder = "Webflow";
  } else if (/id=["'](root|app)["']/i.test(rawHtml) && /type=["']module["']/i.test(rawHtml)) {
    framework = "Client-Side React / Vite SPA";
  }

  let hosting = "Origin Server";
  if (headers.get("x-vercel-id") || /vercel/i.test(server)) {
    hosting = "Vercel Edge Network";
  } else if (headers.get("cf-ray") || /cloudflare/i.test(server)) {
    hosting = "Cloudflare Edge";
  } else if (headers.get("x-nf-request-id") || /netlify/i.test(server)) {
    hosting = "Netlify CDN";
  } else if (headers.get("x-amz-cf-id") || /cloudfront/i.test(server)) {
    hosting = "AWS CloudFront";
  } else if (server) {
    hosting = server;
  }

  const hasHsts = Boolean(headers.get("strict-transport-security"));
  const hasCsp = Boolean(headers.get("content-security-policy"));
  const hasXFrameOptions = Boolean(headers.get("x-frame-options"));
  const hasXContentTypeOptions = Boolean(headers.get("x-content-type-options"));
  const hasReferrerPolicy = Boolean(headers.get("referrer-policy"));

  let securityScore = 100;
  if (!hasHsts) securityScore -= 20;
  if (!hasCsp) securityScore -= 25;
  if (!hasXFrameOptions) securityScore -= 15;
  if (!hasXContentTypeOptions) securityScore -= 15;
  if (!hasReferrerPolicy) securityScore -= 10;
  if (poweredBy) securityScore -= 10;

  const scripts = rawHtml.match(/<script\b[^>]*>([\s\S]*?)<\/script>/gi) || [];
  let externalDeferredScripts = 0;
  let inlineScripts = 0;
  for (const s of scripts) {
    if (/\bsrc=/i.test(s)) {
      if (/\b(defer|async)\b|type=["']module["']/i.test(s)) {
        externalDeferredScripts++;
      }
    } else {
      inlineScripts++;
    }
  }
  const blockingScriptsCount = Math.max(0, scripts.length - externalDeferredScripts - inlineScripts);

  const images = rawHtml.match(/<img\b[^>]*>/gi) || [];
  let unoptimizedImagesCount = 0;
  for (const img of images) {
    const isModern = /\.(webp|avif)/i.test(img) || /_next\/image/i.test(img);
    const hasDims = /\bwidth=/i.test(img) && /\bheight=/i.test(img);
    if (!isModern || !hasDims) unoptimizedImagesCount++;
  }

  const titleMatch = rawHtml.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const titleText = titleMatch ? titleMatch[1].replace(/\s+/g, " ").trim() : "";
  const descMatch =
    rawHtml.match(/<meta\b[^>]*name=["']description["'][^>]*content=["']([^"']*)["'][^>]*>/i) ||
    rawHtml.match(/<meta\b[^>]*content=["']([^"']*)["'][^>]*name=["']description["'][^>]*>/i);
  const descText = descMatch ? descMatch[1].trim() : "";
  const h1Matches = rawHtml.match(/<h1\b[^>]*>/gi) || [];
  const hasCanonical = /<link\b[^>]*rel=["']canonical["'][^>]*>/i.test(rawHtml);
  const hasViewport = /<meta\b[^>]*name=["']viewport["'][^>]*>/i.test(rawHtml);
  const hasOpenGraph = /og:title|og:image/i.test(rawHtml);

  const schemaTypes: string[] = [];
  const ldMatches = rawHtml.match(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi) || [];
  for (const block of ldMatches) {
    const typeMatches = block.matchAll(/"@type"\s*:\s*"([^"]+)"/g);
    for (const m of typeMatches) {
      if (m[1] && !schemaTypes.includes(m[1])) schemaTypes.push(m[1]);
    }
  }

  const hasGtmOrAnalytics =
    rawHtml.includes("googletagmanager.com") ||
    rawHtml.includes("google-analytics.com") ||
    rawHtml.includes("analytics") ||
    rawHtml.includes("ahrefs.com") ||
    rawHtml.includes("connect.facebook.net");

  return {
    profile: {
      framework,
      hosting,
      database: userDatabase || "Undisclosed / Legacy Backend",
      cmsOrBuilder,
      scriptsCount: scripts.length,
      blockingScriptsCount,
      unoptimizedImagesCount,
      totalImagesCount: images.length,
      htmlSizeKb: Math.max(1, Math.round(Buffer.byteLength(rawHtml, "utf8") / 1024)),
      securityHeaders: {
        hasHsts,
        hasCsp,
        hasXFrameOptions,
        hasXContentTypeOptions,
        hasReferrerPolicy,
        exposedPoweredBy: poweredBy,
        securityScore: Math.max(10, securityScore),
      },
      seoAudit: {
        hasTitle: titleText.length > 0,
        titleLength: titleText.length,
        hasMetaDescription: descText.length > 0,
        metaDescriptionLength: descText.length,
        h1Count: h1Matches.length,
        hasCanonical,
        hasViewport,
        hasOpenGraph,
        hasRobotsTxt: robotsOk,
        hasSitemapXml: sitemapOk,
        schemaTypes,
      },
    },
    hasNextJs,
    hasGtmOrAnalytics,
  };
}

export function buildWorkflowAudit(
  selectedLeakIds: string[] | undefined,
  primaryPain: string | undefined
): WorkflowAuditSummary {
  const validIds = Array.isArray(selectedLeakIds)
    ? selectedLeakIds.filter((id) => WORKFLOW_LEAK_OPTIONS.some((opt) => opt.id === id))
    : [];

  const effectiveIds =
    validIds.length > 0
      ? validIds
      : primaryPain?.toLowerCase().includes("workflow") ||
        primaryPain?.toLowerCase().includes("automation")
      ? ["lead-routing", "manual-reporting", "invoice-ops"]
      : ["lead-routing", "slow-queries"];

  const recommendedAutomations: WorkflowRecommendation[] = effectiveIds.map((id) => {
    const opt = WORKFLOW_LEAK_OPTIONS.find((o) => o.id === id)!;
    return {
      leakId: opt.id,
      leakLabel: opt.label,
      shortLabel: opt.shortLabel,
      currentManualProcess: opt.manualProcess,
      dplsAutomationSolution: opt.automationFix,
      weeklyHoursSaved: opt.weeklyHours,
    };
  });

  const estimatedWeeklyHoursWasted = recommendedAutomations.reduce(
    (sum, item) => sum + item.weeklyHoursSaved,
    0
  );
  const annualSavings = estimatedWeeklyHoursWasted * 50 * 65; // 50 weeks * $65/hr blended cost

  return {
    manualLeaks: effectiveIds,
    estimatedWeeklyHoursWasted,
    estimatedAnnualSavingsUsd: `$${annualSavings.toLocaleString("en-US")}/yr`,
    recommendedAutomations,
  };
}

export function buildArchitectureComparison(
  detected: DetectedTechProfile,
  hasGtmOrAnalytics: boolean
): ArchitectureLayerComparison[] {
  return [
    {
      layer: "Frontend Rendering",
      currentStack: `${detected.framework} (${detected.scriptsCount} scripts, ${detected.htmlSizeKb}KB HTML)`,
      dplsEngineered: "Next.js 15 App Router + React 19 Server Components (Zero-JS shell)",
      benefit: "Eliminates hydration stalls and locks sub-second LCP on mobile & desktop",
    },
    {
      layer: "Data & Edge Cache",
      currentStack: `${detected.database} (${detected.hosting})`,
      dplsEngineered: "PostgreSQL + Drizzle ORM + Upstash Redis Distributed Edge Cache",
      benefit: "Sub-40ms edge reads with tagged ISR invalidation and pooled writes",
    },
    {
      layer: "Scripts, Security & SEO",
      currentStack: `${hasGtmOrAnalytics ? "Sync 3rd-party tags" : "Standard scripts"} · Security ${detected.securityHeaders.securityScore}/100`,
      dplsEngineered: "Web Worker Tag Offloading + Strict CSP/HSTS + JSON-LD Entity Graph",
      benefit: "Drops TBT < 35ms, closes header gaps, and boosts AI Search (AEO) indexing",
    },
    {
      layer: "Workflow Automation",
      currentStack: detected.cmsOrBuilder
        ? `${detected.cmsOrBuilder} manual plugins / disconnected forms`
        : "Manual ops / point-to-point webhooks",
      dplsEngineered: "Event-Driven Webhook Bus + Automated Lead, Billing & CRM Sync",
      benefit: "Reclaims wasted manual ops hours with idempotent zero-drop execution",
    },
  ];
}

export function buildRoadmaps(params: {
  domain: string;
  detected: DetectedTechProfile;
  bottlenecks: BottleneckItem[];
  workflowAudit: WorkflowAuditSummary;
  categories: LighthouseCategories;
}): { roadmapPlan1: RoadmapPhase[]; roadmapPlan2: RoadmapPhase[] } {
  const { domain, detected, bottlenecks, workflowAudit, categories } = params;
  const topFix = bottlenecks[0]?.title || "Main-thread script & hydration bottlenecks";
  const topLeak = workflowAudit.recommendedAutomations[0]?.shortLabel || "Manual Lead Routing";

  const securityFixes: string[] = [];
  if (!detected.securityHeaders.hasCsp) securityFixes.push("Strict Content-Security-Policy (CSP)");
  if (!detected.securityHeaders.hasHsts) securityFixes.push("HSTS preload headers");
  if (!detected.seoAudit.hasSitemapXml || !detected.seoAudit.hasRobotsTxt) {
    securityFixes.push("robots.txt + XML sitemap automation");
  }
  const securitySummary =
    securityFixes.length > 0
      ? `Harden edge headers (${securityFixes.join(", ")})`
      : "Verify CSP nonces and automate Lighthouse CI regression guards";

  const roadmapPlan1: RoadmapPhase[] = [
    {
      phase: "Phase 1: Quick-Win Speed & TBT Purge",
      days: "Days 1–4",
      focus: `Fix top bottleneck on ${domain}: ${topFix}`,
      deliverables: [
        detected.blockingScriptsCount > 0 || categories.performance < 90
          ? "Defer/offload blocking 3rd-party scripts (GTM, analytics) to drop TBT < 35ms"
          : "Preload hero LCP assets and inline critical above-the-fold CSS tokens",
        detected.unoptimizedImagesCount > 0
          ? `Convert ${detected.unoptimizedImagesCount} legacy images to AVIF/WebP with explicit width/height`
          : "Enforce responsive srcset priority and font-display swap locking CLS to 0.000",
        securitySummary,
      ],
    },
    {
      phase: "Phase 2: Primary Workflow Leak Plugged",
      days: "Days 5–10",
      focus: `Automate "${topLeak}" to reclaim ${workflowAudit.estimatedWeeklyHoursWasted}+ hrs/wk`,
      deliverables: [
        workflowAudit.recommendedAutomations[0]?.dplsAutomationSolution ||
          "Wire type-safe form/webhook handlers directly to CRM & instant notification channels",
        "Deploy Upstash Redis rate-limiting + cached read endpoint for hot queries",
        detected.seoAudit.schemaTypes.length === 0
          ? "Inject Schema.org JSON-LD (Organization, Service, FAQPage) for Google & AI Search"
          : `Expand existing JSON-LD (${detected.seoAudit.schemaTypes.slice(0, 2).join(", ")}) for AEO`,
      ],
    },
    {
      phase: "Phase 3: Live PageSpeed QA & Handover",
      days: "Days 11–14",
      focus: "95–99+ Verified Launch on Desktop & Mobile",
      deliverables: [
        "Run side-by-side Google PageSpeed Insights v5 verification report",
        "Zero-downtime DNS/Edge deployment + Team SOP walkthrough video",
        "30-day post-sprint bug warranty & monitoring alert hookup",
      ],
    },
  ];

  const roadmapPlan2: RoadmapPhase[] = [
    {
      phase: "Track A: Full Architecture & Database Refactor",
      days: "Weeks 1–2",
      focus: `Migrate ${detected.framework} bottlenecks to Next.js 15 RSC + Typed DB Layer`,
      deliverables: [
        `Replace slow/unpooled ${detected.database} calls with Drizzle ORM schema + indexed read views`,
        "Decompose bloated client bundles into zero-JS React Server Components + streaming Suspense",
        "Implement multi-region Upstash Redis edge cache with webhook-driven tag revalidation",
      ],
    },
    {
      phase: "Track B: End-to-End Autonomous Workflow Fabric",
      days: "Weeks 2–3",
      focus: `Eliminate all ${workflowAudit.recommendedAutomations.length} manual workflow leaks (${workflowAudit.estimatedAnnualSavingsUsd} ROI)`,
      deliverables: [
        ...workflowAudit.recommendedAutomations
          .slice(0, 2)
          .map((item) => item.dplsAutomationSolution),
        "Build internal ops/sales dashboard with dead-letter retry queues & SLA alerts",
      ],
    },
    {
      phase: "Track C: Dedicated Tech Partner Velocity Loop",
      days: "Week 4 & Ongoing",
      focus: "Weekly conversion engineering, CI/CD guardrails & AEO domination",
      deliverables: [
        "Weekly prioritized engineering sprints with automated Playwright + Lighthouse CI gates",
        "Continuous Core Web Vitals telemetry, funnel A/B testing & API cost optimization",
        "Direct async Slack/Discord access + weekly executive KPI & architecture sync",
      ],
    },
  ];

  return { roadmapPlan1, roadmapPlan2 };
}

export async function buildArchitectureBlueprint(params: {
  domain: string;
  detected: DetectedTechProfile;
  categories: LighthouseCategories;
  cwv: CoreWebVitalsSummary;
  primaryPain?: string;
  bottlenecks: BottleneckItem[];
  workflowAudit: WorkflowAuditSummary;
}): Promise<ArchitectureBlueprint> {
  const { domain, detected, categories, cwv, primaryPain, bottlenecks, workflowAudit } = params;
  const slug = sanitizeTableSlug(domain);

  const dbSchemaCode = `// db/schema/${slug}.ts — Drizzle ORM (PostgreSQL)
import { pgTable, text, integer, timestamp, jsonb, index } from "drizzle-orm/pg-core";

export const ${slug}Events = pgTable("${slug}_workflow_events", {
  id: text("id").primaryKey(),
  eventType: text("event_type").notNull(), // lead_captured | invoice_paid | sync_job
  actorEmail: text("actor_email").notNull(),
  payload: jsonb("payload").$type<Record<string, unknown>>().notNull(),
  status: text("status").default("queued").notNull(), // queued | processed | failed
  latencyMs: integer("latency_ms"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [
  index("${slug}_status_created_idx").on(t.status, t.createdAt),
]);

export const ${slug}CacheSnapshots = pgTable("${slug}_edge_snapshots", {
  cacheKey: text("cache_key").primaryKey(),
  etag: text("etag").notNull(),
  score: integer("score").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});`;

  const apiPatternCode = `// app/api/${slug}/ingest/route.ts — Next.js 15 Edge + Redis Pattern
import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";

export async function POST(req: Request) {
  const body = await req.json();
  if (!body?.email || !body?.eventType) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  // 1. Write-through persistence + non-blocking CRM/Slack fan-out
  const eventId = \`evt_\${crypto.randomUUID().slice(0, 8)}\`;
  // await db.insert(${slug}Events).values({ id: eventId, ...body });

  // 2. Bust affected edge cache tag instantly (< 40ms global)
  revalidateTag("${slug}-dashboard");

  return NextResponse.json({ ok: true, eventId }, { status: 202 });
}`;

  const envVarsNeeded = [
    "DATABASE_URL (Neon / Supabase PostgreSQL pooled URL)",
    "UPSTASH_REDIS_REST_URL & UPSTASH_REDIS_REST_TOKEN",
    "RESEND_API_KEY (transactional & lead nurture emails)",
  ];

  let summary = `For ${domain} (${detected.framework} hosted on ${detected.hosting}), your current score of ${categories.performance}/100 (LCP ${cwv.lcp}, TBT ${cwv.tbt}) is primarily held back by ${
    bottlenecks[0]?.title || "render & main-thread overhead"
  }. Moving static shells to React 19 Server Components, backing ${
    detected.database
  } with Upstash Redis tag caching, and automating ${workflowAudit.estimatedWeeklyHoursWasted} hrs/week of manual workflows projects a 99/100 score and ${
    workflowAudit.estimatedAnnualSavingsUsd
  } annual ops savings.`;

  let generatedBy: "gemini-ai" | "deterministic-engine" = "deterministic-engine";

  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    try {
      const prompt = `You are a Principal Systems Architect at Dev Pattern Labs. Write a concise, concrete 2-sentence architectural diagnosis (max 65 words, no markdown headings, no fluff) tailored to ${domain}.
Facts observed:
- Framework: ${detected.framework}, Hosting: ${detected.hosting}, DB input: ${detected.database}
- Lighthouse: Perf ${categories.performance}, A11y ${categories.accessibility}, BP ${categories.bestPractices}, SEO ${categories.seo}
- Core Web Vitals: LCP ${cwv.lcp}, TBT ${cwv.tbt}, CLS ${cwv.cls}, TTFB ${cwv.ttfb}
- Security Headers Score: ${detected.securityHeaders.securityScore}/100
- Primary Pain: ${primaryPain || "Speed & Conversion"}
- Workflow Leaks: ${workflowAudit.recommendedAutomations.map((w) => w.shortLabel).join(", ")} (~${workflowAudit.estimatedWeeklyHoursWasted} hrs/wk)
Output plain text (2 sentences). Reference specific observed numbers.`;

      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.35, maxOutputTokens: 160 },
          }),
          signal: AbortSignal.timeout(6000),
        }
      );

      if (geminiRes.ok) {
        const data = await geminiRes.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text && text.length > 40) {
          summary = text;
          generatedBy = "gemini-ai";
        }
      }
    } catch (err) {
      console.warn("Gemini synthesis skipped (using deterministic engine):", err);
    }
  }

  return {
    summary,
    generatedBy,
    dbSchemaCode,
    apiPatternCode,
    envVarsNeeded,
  };
}

import type {
  AiReadingAudit,
  ArchitectureBlueprint,
  ArchitectureLayerComparison,
  BottleneckItem,
  CoreWebVitalsSummary,
  DetectedTechProfile,
  GoogleCrawlAudit,
  LighthouseCategories,
  RoadmapPhase,
  TechCategory,
  TechOptimizationPlaybook,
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
  techCategory: TechCategory;
} {
  const { rawHtml, headers, robotsOk, sitemapOk, userStack, userDatabase } = params;

  const poweredBy = headers.get("x-powered-by") || "";
  const server = headers.get("server") || "";
  const cookieHeader = headers.get("set-cookie") || "";

  let framework = userStack || "Custom Web Application";
  let techCategory: TechCategory = "Other";
  let cmsOrBuilder: string | null = null;

  const hasNextJs = Boolean(
    rawHtml.includes("/_next/") ||
    rawHtml.includes("__NEXT_DATA__") ||
    /next\.js/i.test(poweredBy) ||
    /self\.__next_f/i.test(rawHtml) ||
    (userStack && /next/i.test(userStack))
  );

  const hasWordPress = Boolean(
    rawHtml.includes("/wp-content/") ||
    rawHtml.includes("/wp-includes/") ||
    rawHtml.includes("wp-json") ||
    /<meta[^>]*name=["']generator["'][^>]*content=["']WordPress/i.test(rawHtml) ||
    (userStack && /wordpress/i.test(userStack))
  );

  const hasDjango = Boolean(
    rawHtml.includes("csrfmiddlewaretoken") ||
    cookieHeader.includes("csrftoken") ||
    cookieHeader.includes("django_") ||
    /gunicorn|uvicorn|WSGIServer/i.test(server) ||
    (userStack && /django/i.test(userStack))
  );

  const hasLaravel = Boolean(
    cookieHeader.includes("laravel_session") ||
    cookieHeader.includes("XSRF-TOKEN") ||
    /name=["']csrf-token["']/i.test(rawHtml) ||
    /wire:id|\/livewire\//i.test(rawHtml) ||
    (userStack && /laravel/i.test(userStack))
  );

  const hasPhp = Boolean(
    hasWordPress ||
    hasLaravel ||
    /PHPSESSID=/i.test(cookieHeader) ||
    /php/i.test(poweredBy) ||
    /\.php(\?|["']|$)/i.test(rawHtml) ||
    (userStack && /php/i.test(userStack))
  );

  const hasReact = Boolean(
    hasNextJs ||
    ((/id=["'](root|app)["']/i.test(rawHtml) || rawHtml.includes("data-reactroot")) &&
      (/type=["']module["']/i.test(rawHtml) || /react/i.test(rawHtml) || /@vite/i.test(rawHtml))) ||
    (userStack && /react/i.test(userStack))
  );

  const hasShopify = Boolean(
    rawHtml.includes("cdn.shopify.com") ||
    rawHtml.includes("Shopify.theme") ||
    (userStack && /shopify/i.test(userStack))
  );

  const hasWebflow = Boolean(
    rawHtml.includes("data-wf-domain") ||
    rawHtml.includes("website-files.com") ||
    (userStack && /webflow/i.test(userStack))
  );

  if (hasNextJs) {
    framework = "Next.js (React Server Components)";
    techCategory = "Next.js";
  } else if (hasWordPress) {
    framework = "WordPress PHP Platform (WooCommerce / CMS)";
    techCategory = "WordPress";
    cmsOrBuilder = "WordPress";
  } else if (hasDjango) {
    framework = "Python / Django Web Application";
    techCategory = "Django";
  } else if (hasLaravel) {
    framework = "Laravel PHP Application";
    techCategory = "Laravel";
  } else if (hasShopify) {
    framework = "Shopify Storefront";
    techCategory = "Shopify";
    cmsOrBuilder = "Shopify";
  } else if (hasWebflow) {
    framework = "Webflow";
    techCategory = "Other";
    cmsOrBuilder = "Webflow";
  } else if (hasReact) {
    framework = "Client-Side React / Vite SPA";
    techCategory = "React";
  } else if (hasPhp) {
    framework = "PHP Web Application (Custom / Legacy)";
    techCategory = "PHP";
  } else if (userStack && /custom.*html|html.*js/i.test(userStack)) {
    framework = "Custom HTML5 / CSS / Vanilla JS";
    techCategory = "Custom HTML/JS";
  } else if (rawHtml.length > 50 && !rawHtml.includes("<script") && !rawHtml.includes("_next")) {
    framework = "Custom HTML5 / Static Markup";
    techCategory = "Custom HTML/JS";
  } else {
    framework = userStack || "Custom Web Application";
    techCategory = "Other";
  }

  // Detect Hosting / CDN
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

  // Security Headers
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

  // DOM Script & Image Diagnostics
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

  // SEO Elements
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

  // Schema.org JSON-LD Entities
  const schemaTypes: string[] = [];
  const ldMatches =
    rawHtml.match(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi) ||
    [];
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
      techCategory,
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
        exposedPoweredBy: poweredBy || null,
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
    techCategory,
  };
}

export function buildGoogleCrawlAudit(params: {
  rawHtml: string;
  headers: Headers;
  statusCode: number;
  robotsOk: boolean;
  robotsTxtBody?: string;
  sitemapOk: boolean;
  domain: string;
}): GoogleCrawlAudit {
  const { rawHtml, headers, statusCode, robotsOk, robotsTxtBody, sitemapOk, domain } = params;

  const canonicalMatch = rawHtml.match(/<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']*)["']/i);
  const canonicalUrl = canonicalMatch ? canonicalMatch[1] : null;
  const hasCanonical = Boolean(canonicalUrl);

  const robotsMetaMatch = rawHtml.match(/<meta\b[^>]*name=["']robots["'][^>]*content=["']([^"']*)["']/i);
  const xRobotsTag = headers.get("x-robots-tag") || "";
  const robotsDirectives = `${robotsMetaMatch ? robotsMetaMatch[1] : ""} ${xRobotsTag}`.toLowerCase();
  const isNoIndex = robotsDirectives.includes("noindex");
  const isIndexable = statusCode >= 200 && statusCode < 400 && !isNoIndex;

  let crawlScore = 100;
  const recommendations: string[] = [];

  if (!robotsOk) {
    crawlScore -= 20;
    recommendations.push("Deploy a standardized /robots.txt to guide Googlebot crawl budget.");
  } else if (robotsTxtBody) {
    if (/Disallow:\s*\/\s*$/m.test(robotsTxtBody)) {
      crawlScore -= 45;
      recommendations.push("CRITICAL: robots.txt contains 'Disallow: /' which blocks all search crawlers.");
    }
    if (!/sitemap:/i.test(robotsTxtBody)) {
      crawlScore -= 10;
      recommendations.push("Include 'Sitemap: https://" + domain + "/sitemap.xml' directive in robots.txt.");
    }
  }

  if (!sitemapOk) {
    crawlScore -= 25;
    recommendations.push("Generate and submit dynamic /sitemap.xml to Google Search Console.");
  }

  if (!hasCanonical) {
    crawlScore -= 15;
    recommendations.push("Add self-referencing <link rel='canonical'> to prevent duplicate URL penalties.");
  }

  if (!isIndexable) {
    crawlScore -= 40;
    recommendations.push(`Crawl blocker detected: HTTP ${statusCode} or noindex directive active.`);
  }

  const status: "Optimized" | "Warning" | "Critical" =
    crawlScore >= 85 ? "Optimized" : crawlScore >= 60 ? "Warning" : "Critical";

  return {
    status,
    robotsTxtReachable: robotsOk,
    robotsTxtDetails: robotsOk
      ? robotsTxtBody && /Disallow:\s*\/\s*$/m.test(robotsTxtBody)
        ? "Reachable, but blocks entire root (Disallow: /)"
        : "Reachable & standard crawler directives configured"
      : "Missing or unreachable (404/500)",
    sitemapXmlReachable: sitemapOk,
    sitemapXmlDetails: sitemapOk ? "Reachable & indexable XML format" : "Not found at /sitemap.xml",
    hasCanonical,
    canonicalUrl,
    httpStatusCode: statusCode,
    isIndexable,
    crawlScore: Math.max(10, crawlScore),
    recommendations:
      recommendations.length > 0
        ? recommendations
        : ["Google crawling configuration is fully optimized with clean indexation directives."],
  };
}

export function buildAiReadingAudit(params: {
  rawHtml: string;
  robotsTxtBody?: string;
  schemaTypes: string[];
  llmsTxtOk: boolean;
}): AiReadingAudit {
  const { rawHtml, robotsTxtBody, schemaTypes, llmsTxtOk } = params;

  const h1Matches = rawHtml.match(/<h1\b[^>]*>/gi) || [];
  const semanticHeadingStructure = h1Matches.length === 1;

  const robots = robotsTxtBody || "";
  const allowsGptBot = !/User-agent:\s*GPTBot[\s\S]*?Disallow:\s*\/\s*$/im.test(robots);
  const allowsClaudeBot = !/User-agent:\s*ClaudeBot[\s\S]*?Disallow:\s*\/\s*$/im.test(robots);
  const allowsPerplexityBot = !/User-agent:\s*PerplexityBot[\s\S]*?Disallow:\s*\/\s*$/im.test(robots);
  const allowsGoogleExtended = !/User-agent:\s*Google-Extended[\s\S]*?Disallow:\s*\/\s*$/im.test(robots);

  const hasStructuredEntityGraph = schemaTypes.length > 0;

  let aiScore = 100;
  const recommendations: string[] = [];

  if (!hasStructuredEntityGraph) {
    aiScore -= 30;
    recommendations.push(
      "Inject Schema.org JSON-LD (Organization, WebSite, FAQPage) for AI answer engines (Perplexity, SearchGPT, Gemini)."
    );
  }

  if (!llmsTxtOk) {
    aiScore -= 15;
    recommendations.push(
      "Deploy /llms.txt standard file to feed AI agents a clean, structured markdown context of your product/services."
    );
  }

  if (!allowsGptBot || !allowsPerplexityBot) {
    aiScore -= 20;
    recommendations.push(
      "AI bots (GPTBot/PerplexityBot) are restricted in robots.txt, preventing citations in generative search."
    );
  }

  if (!semanticHeadingStructure) {
    aiScore -= 15;
    recommendations.push(
      h1Matches.length === 0
        ? "Add a clear single <h1> title tag to define primary entity hierarchy for LLM parsers."
        : "Multiple <h1> tags detected; consolidate into one primary topic node with hierarchical <h2>/<h3>."
    );
  }

  const status: "Ready" | "Partial" | "Missing" =
    aiScore >= 80 ? "Ready" : aiScore >= 55 ? "Partial" : "Missing";

  return {
    status,
    aiScore: Math.max(15, aiScore),
    llmsTxtReachable: llmsTxtOk,
    schemaTypes,
    allowsGptBot,
    allowsClaudeBot,
    allowsPerplexityBot,
    allowsGoogleExtended,
    semanticHeadingStructure,
    hasStructuredEntityGraph,
    recommendations:
      recommendations.length > 0
        ? recommendations
        : ["Fully primed for AI Answer Engine Optimization (AEO), SearchGPT, and Perplexity citation."],
  };
}

export function buildTechOptimizationPlaybook(params: {
  techCategory: TechCategory;
  framework: string;
  currentPerf: number;
  cwv: CoreWebVitalsSummary;
}): TechOptimizationPlaybook {
  const { techCategory, framework, currentPerf, cwv } = params;

  switch (techCategory) {
    case "WordPress":
      return {
        technology: framework,
        techCategory: "WordPress",
        currentScoreEstimated: currentPerf,
        optimizedScoreProjected: 92,
        expectedLcpReduction: `${cwv.lcp} → 0.8s`,
        expectedTbtReduction: `${cwv.tbt} → < 35ms`,
        expectedTtfbReduction: `${cwv.ttfb} → 42ms`,
        turnaroundTimeline: "24-48 Hours",
        keyOptimizations: [
          "Seamless WordPress Caching: Redis Object Cache drops MySQL queries from 150+ to < 10 per request.",
          "Selective Plugin Asset Unloading: Dequeue Contact Form 7, WooCommerce blocks & heavy sliders on non-shop pages.",
          "Automated Media Pipeline: On-the-fly WebP/AVIF generation with responsive native <picture> tags.",
          "FastCGI / Edge Microcaching: Global Cloudflare Edge Page Caching with instant cache purge on post update.",
          "Zero Plugin Disruption: Complete safety guarantee for WooCommerce checkout, payments, and wp-admin.",
        ],
        seamlessGuarantee:
          "100% Seamless WordPress Guarantee: No plugin breakage, no design shifts, no downtime. Your wp-admin and shop operate identically, guaranteed 90+ Core Web Vitals.",
      };

    case "Django":
      return {
        technology: framework,
        techCategory: "Django",
        currentScoreEstimated: currentPerf,
        optimizedScoreProjected: 95,
        expectedLcpReduction: `${cwv.lcp} → 0.7s`,
        expectedTbtReduction: `${cwv.tbt} → < 25ms`,
        expectedTtfbReduction: `${cwv.ttfb} → 38ms`,
        turnaroundTimeline: "24-48 Hours",
        keyOptimizations: [
          "Gunicorn/Uvicorn ASGI concurrency with uvloop worker classes for ultra-high throughput.",
          "WhiteNoise + Global Edge CDN static asset compression (Brotli/Gzip) with immutable headers.",
          "Django Template Fragment Caching ({% cache 3600 %}) backed by distributed Upstash Redis.",
          "ORM N+1 Elimination: Enforce select_related() and prefetch_related() on core view queries.",
          "Database Connection Pooling with PgBouncer to eliminate backend connection handshakes.",
        ],
        seamlessGuarantee:
          "Seamless Python/Django Architecture: Zero template syntax rewrites. Pure performance tuning across ASGI, Redis, and Edge caching for 95+ speed.",
      };

    case "Laravel":
      return {
        technology: framework,
        techCategory: "Laravel",
        currentScoreEstimated: currentPerf,
        optimizedScoreProjected: 94,
        expectedLcpReduction: `${cwv.lcp} → 0.7s`,
        expectedTbtReduction: `${cwv.tbt} → < 30ms`,
        expectedTtfbReduction: `${cwv.ttfb} → 35ms`,
        turnaroundTimeline: "24-48 Hours",
        keyOptimizations: [
          "Laravel Octane + Swoole / RoadRunner in-memory runtime (boot time drops to < 5ms).",
          "Production Bytecode Cache: config:cache, route:cache, view:cache, event:cache.",
          "Redis Tagged Model Cache with automated Eloquent observer invalidation.",
          "Vite asset chunking with critical above-the-fold CSS inlining.",
          "OPcache JIT enabled with 256MB memory buffer.",
        ],
        seamlessGuarantee:
          "Native Laravel Velocity: Retains all Blade/Livewire/Inertia conventions while delivering 94+ PageSpeed and sub-50ms TTFB globally.",
      };

    case "Next.js":
      return {
        technology: framework,
        techCategory: "Next.js",
        currentScoreEstimated: currentPerf,
        optimizedScoreProjected: 97,
        expectedLcpReduction: `${cwv.lcp} → 0.6s`,
        expectedTbtReduction: `${cwv.tbt} → < 20ms`,
        expectedTtfbReduction: `${cwv.ttfb} → 30ms`,
        turnaroundTimeline: "24-48 Hours",
        keyOptimizations: [
          "React 19 Server Components (RSC): Strip JavaScript from static shells to drop TBT to zero.",
          "Streaming SSR with <Suspense> boundaries for instant Time to First Byte.",
          "next/image AVIF transcoding with fetchpriority='high' hero preloading.",
          "next/font Google font subsetting locking CLS permanently to 0.000.",
          "Edge ISR (Incremental Static Regeneration) tagged cache revalidation via Upstash Redis.",
        ],
        seamlessGuarantee:
          "Next.js 15 Peak Velocity: Engineered strictly to Vercel/Next.js core web vitals best practices, unlocking 97+ performance.",
      };

    case "React":
      return {
        technology: framework,
        techCategory: "React",
        currentScoreEstimated: currentPerf,
        optimizedScoreProjected: 93,
        expectedLcpReduction: `${cwv.lcp} → 0.8s`,
        expectedTbtReduction: `${cwv.tbt} → < 40ms`,
        expectedTtfbReduction: `${cwv.ttfb} → 45ms`,
        turnaroundTimeline: "24-48 Hours",
        keyOptimizations: [
          "Granular route code-splitting with dynamic React.lazy() and Suspense fallback.",
          "Static Pre-rendering (SSG) / Edge HTML caching to solve Googlebot and AI crawler indexing.",
          "Vite roll-up bundle optimization & tree-shaking of heavy third-party vendor packages.",
          "Web Worker offloading for analytics and client-side telemetry.",
        ],
        seamlessGuarantee:
          "Zero-Regression React Modernization: Instant client interactions with server-rendered speed benefits, reaching 93+ speed.",
      };

    case "Shopify":
      return {
        technology: framework,
        techCategory: "Shopify",
        currentScoreEstimated: currentPerf,
        optimizedScoreProjected: 91,
        expectedLcpReduction: `${cwv.lcp} → 0.9s`,
        expectedTbtReduction: `${cwv.tbt} → < 45ms`,
        expectedTtfbReduction: `${cwv.ttfb} → 55ms`,
        turnaroundTimeline: "24-48 Hours",
        keyOptimizations: [
          "Theme App Extension audit: purge abandoned tracking tags and unused app CSS/JS.",
          "Native Shopify responsive <picture> picture tags with explicit width/height to eliminate CLS.",
          "Defer non-critical third-party apps (reviews, live chat, currency switchers) until user interaction.",
          "Minified Liquid asset bundles and critical CSS pre-inlining.",
        ],
        seamlessGuarantee:
          "Safe E-Commerce Optimization: 100% preservation of checkout, cart, payment gateways, and app functionality with 90+ score.",
      };

    default:
      return {
        technology: framework,
        techCategory: "Custom HTML/JS",
        currentScoreEstimated: currentPerf,
        optimizedScoreProjected: 98,
        expectedLcpReduction: `${cwv.lcp} → 0.6s`,
        expectedTbtReduction: `${cwv.tbt} → < 15ms`,
        expectedTtfbReduction: `${cwv.ttfb} → 25ms`,
        turnaroundTimeline: "24-48 Hours",
        keyOptimizations: [
          "Brotli compression + Global Anycast Edge CDN caching for instantaneous 25ms TTFB.",
          "Inline critical path CSS tokens and defer all non-critical JavaScript.",
          "Native AVIF/WebP image formatting with explicit aspect ratios to eradicate CLS.",
          "HTTP/2 & HTTP/3 multiplexing with font origin preconnect hints.",
        ],
        seamlessGuarantee:
          "Ultra-Lean Static Architecture: Maximizes raw speed, security, and crawl efficiency up to 98/100.",
      };
  }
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
      layer: "Google Crawling & AI Reading (AEO)",
      currentStack: `${detected.seoAudit.schemaTypes.length > 0 ? "Basic metadata" : "No Schema JSON-LD"} · Robots/Sitemap Basic`,
      dplsEngineered: "Schema.org Knowledge Graph + /llms.txt Standard + GPTBot/ClaudeBot Crawler Passports",
      benefit: "Ensures Googlebot zero-budget crawl waste and unlocks top AI citations in Perplexity & SearchGPT",
    },
    {
      layer: "Scripts & Security Headers",
      currentStack: `${hasGtmOrAnalytics ? "Sync 3rd-party tags" : "Standard scripts"} · Security ${detected.securityHeaders.securityScore}/100`,
      dplsEngineered: "Web Worker Tag Offloading + Strict CSP/HSTS Preload Headers",
      benefit: "Drops TBT < 35ms, closes clickjacking/XSS gaps, and achieves 100/100 security grade",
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
}): {
  roadmapRapid24_48h: RoadmapPhase[];
  roadmapPlan1: RoadmapPhase[];
  roadmapPlan2: RoadmapPhase[];
} {
  const { domain, detected, bottlenecks, workflowAudit, categories } = params;
  const topFix = bottlenecks[0]?.title || "Main-thread script & hydration bottlenecks";
  const topLeak = workflowAudit.recommendedAutomations[0]?.shortLabel || "Manual Lead Routing";

  const securityFixes: string[] = [];
  if (!detected.securityHeaders.hasCsp) securityFixes.push("Content-Security-Policy (CSP)");
  if (!detected.securityHeaders.hasHsts) securityFixes.push("HSTS preload");
  if (!detected.seoAudit.hasSitemapXml || !detected.seoAudit.hasRobotsTxt) {
    securityFixes.push("robots.txt & sitemap.xml");
  }

  // 1. Plan 0: 24–48h Rapid Optimization Sprint (Turbo Turnaround)
  const roadmapRapid24_48h: RoadmapPhase[] = [
    {
      phase: "Hours 0–12: Core Web Vitals Triage & Asset Purge",
      days: "Hours 0–12",
      focus: `Instant speed recovery on ${domain}: Sub-second LCP & TBT purge`,
      deliverables: [
        detected.unoptimizedImagesCount > 0
          ? `Transcode ${detected.unoptimizedImagesCount} legacy images to AVIF/WebP with explicit width/height tags`
          : "Enforce fetchpriority='high' hero preload and inline above-the-fold critical CSS tokens",
        detected.blockingScriptsCount > 0
          ? `Defer or offload ${detected.blockingScriptsCount} render-blocking scripts to drop TBT below 35ms`
          : "Eliminate main-thread script lag and configure font-display: swap to prevent layout shifts",
        "Enable edge gzip/brotli asset compression and tune HTTP cache-control headers",
      ],
    },
    {
      phase: "Hours 13–24: Google Crawling & Technical Indexing Seal",
      days: "Hours 13–24",
      focus: "Eliminate crawl budget leaks & seal indexability",
      deliverables: [
        "Audit and standardize /robots.txt with verified Disallow directives & sitemap links",
        "Generate and validate dynamic /sitemap.xml with correct priority & changefreq attributes",
        "Implement self-referencing canonical tags across all viewports to prevent duplicate content flags",
        "Audit redirect chains and eliminate 301/302 hops for Googlebot and mobile crawlers",
      ],
    },
    {
      phase: "Hours 25–48: AI Reading Setup & 95+ PageSpeed Verification",
      days: "Hours 25–48",
      focus: "AEO entity graph, LLM agent readiness & verified handover",
      deliverables: [
        "Inject Schema.org JSON-LD structured data (Organization, WebSite, FAQPage, Services) for AI search engines",
        "Permit AI crawlers (GPTBot, ClaudeBot, PerplexityBot, Google-Extended) in robots.txt for AI search citation",
        "Deploy /llms.txt standard file to feed AI assistants clean product context without noise",
        "Run live Google PageSpeed Insights v5 verification to certify 90–99+ Performance score handover",
      ],
    },
  ];

  // 2. Plan 1: 14-Day Performance Sprint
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
        `Harden edge security headers (${securityFixes.join(", ") || "Strict CSP & HSTS"})`,
      ],
    },
    {
      phase: "Phase 2: Primary Workflow Leak Plugged & AEO Engine",
      days: "Days 5–10",
      focus: `Automate "${topLeak}" to reclaim ${workflowAudit.estimatedWeeklyHoursWasted}+ hrs/wk`,
      deliverables: [
        workflowAudit.recommendedAutomations[0]?.dplsAutomationSolution ||
          "Wire type-safe form/webhook handlers directly to CRM & instant notification channels",
        "Deploy Upstash Redis rate-limiting + cached read endpoint for hot queries",
        detected.seoAudit.schemaTypes.length === 0
          ? "Inject Schema.org JSON-LD (Organization, Service, FAQPage) and /llms.txt for Google & AI Search"
          : `Expand existing JSON-LD (${detected.seoAudit.schemaTypes.slice(0, 2).join(", ")}) for AEO domination`,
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

  // 3. Plan 2: Dedicated Tech Partner Retainer
  const roadmapPlan2: RoadmapPhase[] = [
    {
      phase: "Track A: Full Architecture & Database Refactor",
      days: "Weeks 1–2",
      focus: `Modernize ${detected.framework} bottlenecks to Next.js 15 RSC + Typed DB Layer`,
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

  return { roadmapRapid24_48h, roadmapPlan1, roadmapPlan2 };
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
  } with Upstash Redis tag caching, and automating ${workflowAudit.estimatedWeeklyHoursWasted} hrs/week of manual workflows projects a 90+ performance score and ${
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

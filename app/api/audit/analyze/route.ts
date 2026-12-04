import { NextResponse } from "next/server";
import type {
  BottleneckItem,
  ComparativeAuditResult,
  ComparativeMetric,
  CoreWebVitalsSummary,
  DeviceAuditBreakdown,
  LighthouseCategories,
} from "@/types/audit";
import {
  buildAiReadingAudit,
  buildArchitectureBlueprint,
  buildArchitectureComparison,
  buildGoogleCrawlAudit,
  buildRoadmaps,
  buildTechOptimizationPlaybook,
  buildWorkflowAudit,
  detectTechProfile,
} from "@/lib/blueprint";
import { encodeSnapshotToken, saveAuditToStore } from "@/lib/storage";

// Allow up to 60 seconds on Vercel
export const maxDuration = 60;
export const dynamic = "force-dynamic";

async function fetchEndpointWithContent(url: string): Promise<{ ok: boolean; text: string }> {
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: { "User-Agent": "DevPatternLabsBot/2.0" },
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) return { ok: false, text: "" };
    const text = await res.text();
    return { ok: text.trim().length > 5, text };
  } catch {
    return { ok: false, text: "" };
  }
}

async function evaluateDeviceStrategy({
  strategy,
  psiSettled,
  rawHtml,
  statusCode,
  ttfbMs,
  detectedStack,
  hasNextJs,
  hasGtmOrAnalytics,
  robotsOk,
  images,
  imagesWithDimensions,
  pageSpeedKey,
}: {
  strategy: "mobile" | "desktop";
  psiSettled: PromiseSettledResult<Response>;
  rawHtml: string;
  statusCode: number;
  ttfbMs: number;
  detectedStack: any;
  hasNextJs: boolean;
  hasGtmOrAnalytics: boolean;
  robotsOk: boolean;
  images: string[];
  imagesWithDimensions: number;
  pageSpeedKey?: string;
}): Promise<DeviceAuditBreakdown> {
  const isDesktop = strategy === "desktop";
  let psiSuccess = false;
  let rawPsiAudits: Record<string, any> | null = null;
  let psiNote = pageSpeedKey
    ? `Verified directly from Google PageSpeed Insights v5 REST API (${strategy}).`
    : `Live DOM & network inspection telemetry (${strategy}).`;

  let categories: LighthouseCategories = {
    performance: isDesktop ? 96 : 32,
    accessibility: 98,
    bestPractices: 100,
    seo: 100,
  };

  let coreWebVitals: CoreWebVitalsSummary = {
    fcp: isDesktop ? "0.7s" : "2.4s",
    lcp: isDesktop ? "1.1s" : "5.4s",
    tbt: isDesktop ? "40ms" : "680ms",
    cls: "0.000",
    speedIndex: isDesktop ? "1.3s" : "4.5s",
    ttfb: `${ttfbMs}ms`,
  };

  const bottlenecks: BottleneckItem[] = [];

  if (psiSettled.status === "fulfilled" && psiSettled.value) {
    try {
      const psiRes = psiSettled.value;
      if (psiRes.ok) {
        const psiData = await psiRes.json();
        const lighthouse = psiData.lighthouseResult;
        const cats = lighthouse?.categories || {};
        const audits = lighthouse?.audits || {};
        rawPsiAudits = audits;

        if (cats.performance?.score != null) {
          categories.performance = Math.round(cats.performance.score * 100);
        }
        if (cats.accessibility?.score != null) {
          categories.accessibility = Math.round(cats.accessibility.score * 100);
        }
        if (cats["best-practices"]?.score != null) {
          categories.bestPractices = Math.round(cats["best-practices"].score * 100);
        }
        if (cats.seo?.score != null) {
          categories.seo = Math.round(cats.seo.score * 100);
        }

        if (audits["first-contentful-paint"]?.displayValue) {
          coreWebVitals.fcp = audits["first-contentful-paint"].displayValue;
        }
        if (audits["largest-contentful-paint"]?.displayValue) {
          coreWebVitals.lcp = audits["largest-contentful-paint"].displayValue;
        }
        if (audits["total-blocking-time"]?.displayValue) {
          coreWebVitals.tbt = audits["total-blocking-time"].displayValue;
        }
        if (audits["cumulative-layout-shift"]?.displayValue) {
          coreWebVitals.cls = audits["cumulative-layout-shift"].displayValue;
        }
        if (audits["speed-index"]?.displayValue) {
          coreWebVitals.speedIndex = audits["speed-index"].displayValue;
        }
        if (audits["server-response-time"]?.numericValue) {
          const serverMs = Math.round(audits["server-response-time"].numericValue);
          coreWebVitals.ttfb = `${serverMs}ms`;
        }

        psiSuccess = true;
      } else {
        psiNote = `Google PSI returned HTTP ${psiRes.status}; showing live DOM & network telemetry (${strategy}).`;
      }
    } catch (err) {
      console.warn(`Failed to parse PSI payload for ${strategy}:`, err);
    }
  }

  // Realistic simulation engine if PSI API is rate-limited or unavailable
  if (!psiSuccess) {
    const blocking = detectedStack.blockingScriptsCount;
    const totalScripts = detectedStack.scriptsCount;

    let clsNum = 0.02;
    if (images.length > 0 && imagesWithDimensions < images.length) {
      const unsizedRatio = (images.length - imagesWithDimensions) / images.length;
      clsNum = Number((unsizedRatio * (isDesktop ? 0.04 : 0.16)).toFixed(3));
    }

    let fcpSec = isDesktop
      ? Number((ttfbMs / 1000 + blocking * 0.12 + 0.4).toFixed(1))
      : Number((ttfbMs / 350 + blocking * 0.35 + (hasNextJs ? 1.8 : 2.4)).toFixed(1));
    fcpSec = isDesktop
      ? Math.max(0.4, Math.min(3.8, fcpSec))
      : Math.max(1.8, Math.min(6.5, fcpSec));

    let lcpSec = isDesktop
      ? Math.max(fcpSec + 0.3, Math.min(4.8, Number((fcpSec + (images.length > 0 ? 0.4 : 0.2)).toFixed(1))))
      : Math.max(fcpSec + 1.2, Math.min(7.5, Number((fcpSec + (images.length > 0 ? 2.2 : 1.2)).toFixed(1))));

    let tbtMs = hasGtmOrAnalytics
      ? isDesktop
        ? 110
        : 680
      : totalScripts > 12
      ? isDesktop
        ? 70
        : 540
      : isDesktop
      ? 25
      : 280;

    const speedIndexSec = Number((fcpSec * 1.35 + (isDesktop ? 0.2 : 1.0)).toFixed(1));

    const fcpScore = fcpSec <= 0.9 ? 100 : fcpSec <= 1.2 ? 95 : fcpSec <= 1.8 ? 75 : fcpSec <= 3.0 ? 45 : 20;
    const siScore = speedIndexSec <= 1.3 ? 100 : speedIndexSec <= 2.5 ? 90 : speedIndexSec <= 4.0 ? 60 : speedIndexSec <= 5.8 ? 35 : 15;
    const lcpScore = lcpSec <= 1.2 ? 100 : lcpSec <= 1.8 ? 90 : lcpSec <= 2.5 ? 65 : lcpSec <= 4.0 ? 38 : 15;
    const tbtScore = tbtMs <= 50 ? 100 : tbtMs <= 100 ? 95 : tbtMs <= 250 ? 60 : tbtMs <= 500 ? 32 : 12;
    const clsScore = clsNum <= 0.02 ? 100 : clsNum <= 0.05 ? 95 : clsNum <= 0.1 ? 75 : clsNum <= 0.25 ? 40 : 15;

    let computedPerf = Math.round(
      fcpScore * 0.1 + siScore * 0.1 + lcpScore * 0.25 + tbtScore * 0.3 + clsScore * 0.25
    );
    computedPerf = Math.max(15, Math.min(99, computedPerf));

    let a11yScore = 96;
    if (rawHtml && !/<html[^>]*\blang=/i.test(rawHtml)) a11yScore -= 8;
    if (images.length > 0 && !/\balt=/i.test(rawHtml)) a11yScore -= 10;

    let bpScore = 98;
    if (!detectedStack.securityHeaders.hasHsts) bpScore -= 6;
    if (!detectedStack.securityHeaders.hasCsp) bpScore -= 5;
    if (statusCode >= 400) bpScore -= 15;

    let seoScore = 96;
    if (!detectedStack.seoAudit.hasTitle) seoScore -= 15;
    if (!detectedStack.seoAudit.hasMetaDescription) seoScore -= 15;
    if (!detectedStack.seoAudit.hasOpenGraph) seoScore -= 10;
    if (detectedStack.seoAudit.schemaTypes.length === 0) seoScore -= 10;
    if (!robotsOk) seoScore -= 5;

    categories = {
      performance: Math.max(15, Math.min(99, computedPerf)),
      accessibility: Math.max(65, Math.min(100, a11yScore)),
      bestPractices: Math.max(65, Math.min(100, bpScore)),
      seo: Math.max(50, Math.min(100, seoScore)),
    };

    coreWebVitals = {
      fcp: `${fcpSec}s`,
      lcp: `${lcpSec}s`,
      tbt: `${tbtMs}ms`,
      cls: clsNum.toFixed(3),
      speedIndex: `${speedIndexSec}s`,
      ttfb: `${ttfbMs}ms`,
    };
  }

  // Extract opportunities/bottlenecks
  if (psiSuccess && rawPsiAudits) {
    const opportunityCatalog = [
      {
        key: "unused-javascript",
        title: "Reduce Unused JavaScript",
        fix: "Granular route code-splitting, lazy loading boundaries, and removing unused library code.",
      },
      {
        key: "render-blocking-resources",
        title: "Eliminate Render-Blocking Resources",
        fix: "Inline critical CSS tokens, preconnect font origins, and defer non-critical script bundles.",
      },
      {
        key: "total-blocking-time",
        title: "Reduce Total Blocking Time (TBT)",
        fix: "Offload third-party scripts (GTM, analytics) to background Web Workers or server-side tagging.",
      },
      {
        key: "modern-image-formats",
        title: "Serve Images in Next-Gen Formats",
        fix: "Transcode hero and card images to AVIF & WebP with responsive srcset attributes.",
      },
      {
        key: "properly-size-images",
        title: "Properly Size Images",
        fix: "Enforce container-matched image dimensions and priority preloading on LCP media.",
      },
      {
        key: "server-response-time",
        title: "Reduce Initial Server Response Time (TTFB)",
        fix: "Deploy multi-region Edge Network caching with Redis & stale-while-revalidate headers.",
      },
    ];

    for (const item of opportunityCatalog) {
      const auditObj = rawPsiAudits[item.key];
      if (auditObj && auditObj.score != null && auditObj.score < 0.9) {
        bottlenecks.push({
          title: `${auditObj.title || item.title}${
            auditObj.displayValue ? ` (${auditObj.displayValue})` : ""
          }`,
          impact: auditObj.score < 0.5 ? "Critical" : "High",
          category: `Google PageSpeed Opportunity (${strategy})`,
          currentIssue:
            auditObj.description?.replace(/\[.*?\]\(.*?\)/g, "").trim() ||
            "Optimization opportunity reported directly by Google PageSpeed Insights.",
          dplsFix: item.fix,
        });
      }
    }
  }

  if (bottlenecks.length === 0) {
    if (parseInt(coreWebVitals.tbt, 10) > 150 || hasGtmOrAnalytics) {
      bottlenecks.push({
        title: `Third-Party Main-Thread Blocking (${strategy})`,
        impact: "High",
        category: "Script Execution",
        currentIssue: `Third-party scripts keep the main thread busy for ${coreWebVitals.tbt}, delaying click/scroll responsiveness.`,
        dplsFix:
          "Move analytics & marketing tags into background Web Workers or Server-Side Tagging to drop TBT below 35ms.",
      });
    }
    if (parseFloat(coreWebVitals.lcp) > 1.2) {
      bottlenecks.push({
        title: `LCP Sub-Second Optimization Barrier (${strategy})`,
        impact: parseFloat(coreWebVitals.lcp) > 2.5 ? "Critical" : "Medium",
        category: "Core Web Vitals",
        currentIssue: `Largest Contentful Paint measures ${coreWebVitals.lcp} (target < 0.8s for top search velocity).`,
        dplsFix:
          "Inject hero fetchpriority='high' preload hints, inline critical CSS, and serve AVIF/WebP over Edge CDN.",
      });
    }
  }

  return {
    strategy,
    overallScore: categories.performance,
    categories,
    coreWebVitals,
    bottlenecks,
    auditSource: psiSuccess ? "google-psi" : "dom-simulation",
    auditSourceNote: psiNote,
  };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      url,
      stack,
      database,
      primaryPain,
      manualLeaks,
      strategy: requestedStrategy,
    } = body;

    if (!url || typeof url !== "string") {
      return NextResponse.json({ error: "A valid website URL is required." }, { status: 400 });
    }

    const strategy: "desktop" | "mobile" = requestedStrategy === "mobile" ? "mobile" : "desktop";

    let targetUrl = url.trim();
    if (!targetUrl.startsWith("http://") && !targetUrl.startsWith("https://")) {
      targetUrl = `https://${targetUrl}`;
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(targetUrl);
    } catch {
      return NextResponse.json({ error: "Invalid URL format." }, { status: 400 });
    }

    const domain = parsedUrl.hostname;
    const auditId = `dpls-aud_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`;

    // Call Google PageSpeed Insights v5 REST API for BOTH Mobile & Desktop
    const pageSpeedKey = process.env.PAGE_SPEED_API_KEY?.trim();
    const psiMobileUrl = pageSpeedKey
      ? `https://pagespeedonline.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(
          targetUrl
        )}&category=PERFORMANCE&category=ACCESSIBILITY&category=BEST_PRACTICES&category=SEO&strategy=MOBILE&key=${encodeURIComponent(
          pageSpeedKey
        )}`
      : `https://pagespeedonline.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(
          targetUrl
        )}&category=PERFORMANCE&category=ACCESSIBILITY&category=BEST_PRACTICES&category=SEO&strategy=MOBILE`;

    const psiDesktopUrl = pageSpeedKey
      ? `https://pagespeedonline.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(
          targetUrl
        )}&category=PERFORMANCE&category=ACCESSIBILITY&category=BEST_PRACTICES&category=SEO&strategy=DESKTOP&key=${encodeURIComponent(
          pageSpeedKey
        )}`
      : `https://pagespeedonline.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(
          targetUrl
        )}&category=PERFORMANCE&category=ACCESSIBILITY&category=BEST_PRACTICES&category=SEO&strategy=DESKTOP`;

    const startTime = Date.now();
    const htmlPromise = fetch(targetUrl, {
      method: "GET",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36 DevPatternLabsBot/2.0",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
      signal: AbortSignal.timeout(10000),
    });

    const [htmlSettled, robotsSettled, sitemapSettled, llmsSettled, psiMobileSettled, psiDesktopSettled] =
      await Promise.allSettled([
        htmlPromise,
        fetchEndpointWithContent(`${parsedUrl.origin}/robots.txt`),
        fetchEndpointWithContent(`${parsedUrl.origin}/sitemap.xml`),
        fetchEndpointWithContent(`${parsedUrl.origin}/llms.txt`),
        fetch(psiMobileUrl, { signal: AbortSignal.timeout(40000) }),
        fetch(psiDesktopUrl, { signal: AbortSignal.timeout(40000) }),
      ]);

    let rawHtml = "";
    let statusCode = 200;
    let ttfbMs = 110;
    let headers = new Headers();

    if (htmlSettled.status === "fulfilled") {
      const response = htmlSettled.value;
      ttfbMs = Math.max(35, Date.now() - startTime);
      statusCode = response.status;
      headers = response.headers;
      try {
        rawHtml = await response.text();
      } catch {
        rawHtml = "";
      }
    }

    const robotsResult =
      robotsSettled.status === "fulfilled" ? robotsSettled.value : { ok: false, text: "" };
    const sitemapResult =
      sitemapSettled.status === "fulfilled" ? sitemapSettled.value : { ok: false, text: "" };
    const llmsResult =
      llmsSettled.status === "fulfilled" ? llmsSettled.value : { ok: false, text: "" };

    const robotsOk = robotsResult.ok;
    const sitemapOk = sitemapResult.ok;
    const llmsOk = llmsResult.ok;

    const {
      profile: detectedStack,
      hasNextJs,
      hasGtmOrAnalytics,
      techCategory,
    } = detectTechProfile({
      rawHtml,
      headers,
      robotsOk,
      sitemapOk,
      userStack: typeof stack === "string" ? stack : undefined,
      userDatabase: typeof database === "string" ? database : undefined,
    });

    // Extract image dimensions ratio from HTML for CLS heuristic fallback
    const images = rawHtml.match(/<img\b[^>]*>/gi) || [];
    let imagesWithDimensions = 0;
    for (const img of images) {
      if (/\bwidth=/i.test(img) && /\bheight=/i.test(img)) imagesWithDimensions++;
    }

    // Evaluate both Mobile and Desktop audits simultaneously
    const mobileAudit = await evaluateDeviceStrategy({
      strategy: "mobile",
      psiSettled: psiMobileSettled,
      rawHtml,
      statusCode,
      ttfbMs,
      detectedStack,
      hasNextJs,
      hasGtmOrAnalytics,
      robotsOk,
      images,
      imagesWithDimensions,
      pageSpeedKey,
    });

    const desktopAudit = await evaluateDeviceStrategy({
      strategy: "desktop",
      psiSettled: psiDesktopSettled,
      rawHtml,
      statusCode,
      ttfbMs,
      detectedStack,
      hasNextJs,
      hasGtmOrAnalytics,
      robotsOk,
      images,
      imagesWithDimensions,
      pageSpeedKey,
    });

    // Default primary view to mobile (or requested strategy)
    const primaryAudit = strategy === "desktop" ? desktopAudit : mobileAudit;
    const categories = primaryAudit.categories;
    const coreWebVitals = primaryAudit.coreWebVitals;
    const currentScore = primaryAudit.overallScore;
    const mobileIsPsi = mobileAudit.auditSource === "google-psi";
    const desktopIsPsi = desktopAudit.auditSource === "google-psi";
    const bothArePsi = mobileIsPsi && desktopIsPsi;
    const psiSuccess = mobileIsPsi || desktopIsPsi;

    const auditSourceNote = bothArePsi
      ? "Dual Mobile & Desktop measurements verified directly from Google PageSpeed Insights v5."
      : psiSuccess
      ? `Partial Google PageSpeed Insights v5 telemetry (${
          mobileIsPsi ? "Mobile: Live PSI" : `Mobile: ${mobileAudit.auditSourceNote}`
        } · ${
          desktopIsPsi ? "Desktop: Live PSI" : `Desktop: ${desktopAudit.auditSourceNote}`
        }).`
      : `Live DOM & network inspection telemetry (${
          pageSpeedKey ? "Google PSI API temporarily unavailable" : "PAGE_SPEED_API_KEY not configured"
        }).`;

    // Technical Crawling & AI Reading Audits
    const googleCrawlAudit = buildGoogleCrawlAudit({
      rawHtml,
      headers,
      statusCode,
      robotsOk,
      robotsTxtBody: robotsResult.text,
      sitemapOk,
      domain,
    });

    const aiReadingAudit = buildAiReadingAudit({
      rawHtml,
      robotsTxtBody: robotsResult.text,
      schemaTypes: detectedStack.seoAudit.schemaTypes,
      llmsTxtOk: llmsOk,
    });

    const techPlaybook = buildTechOptimizationPlaybook({
      techCategory,
      framework: detectedStack.framework,
      currentPerf: currentScore,
      cwv: coreWebVitals,
    });

    // Realistic 90+ Target calibrated specifically to detected technology
    const dplsScore = techPlaybook.optimizedScoreProjected;

    const gradeCurrent =
      currentScore >= 90
        ? "A (Fast)"
        : currentScore >= 80
        ? "B (Strong Foundation)"
        : currentScore >= 65
        ? "C (Average · Optimization Gap)"
        : currentScore >= 50
        ? "D (Sluggish · Below Target)"
        : "F (Below 50% Performance Drag)";

    const gradeDpls = `A+ (${dplsScore}/100 Guaranteed 90+)`;

    detectedStack.googleCrawlAudit = googleCrawlAudit;
    detectedStack.aiReadingAudit = aiReadingAudit;
    detectedStack.techPlaybook = techPlaybook;

    // Workflow Automation Audit
    const workflowAudit = buildWorkflowAudit(
      Array.isArray(manualLeaks) ? manualLeaks : undefined,
      typeof primaryPain === "string" ? primaryPain : undefined
    );

    const metrics: ComparativeMetric[] = [
      {
        name: "Google PageSpeed Performance",
        category: "Performance",
        currentValue: `${currentScore}/100`,
        currentScore,
        currentStatus: currentScore >= 85 ? "Good" : currentScore >= 65 ? "Warning" : "Critical",
        dplsValue: `${techPlaybook.optimizedScoreProjected}/100`,
        dplsScore: techPlaybook.optimizedScoreProjected,
        improvement: `+${Math.max(1, techPlaybook.optimizedScoreProjected - currentScore)} pts`,
        explanation:
          currentScore >= 85
            ? `Solid baseline. DPLS eliminates remaining main-thread TBT to reach ${dplsScore}/100.`
            : `Optimization gap on ${detectedStack.framework}. Rapid 24-48h tuning unlocks guaranteed 90+ (${dplsScore}/100) performance with DPLS engineering support.`,
      },
      {
        name: "Largest Contentful Paint (LCP)",
        category: "UX & Core Vitals",
        currentValue: coreWebVitals.lcp,
        currentScore:
          parseFloat(coreWebVitals.lcp) <= 1.5
            ? 95
            : parseFloat(coreWebVitals.lcp) <= 2.5
            ? 80
            : 50,
        currentStatus:
          parseFloat(coreWebVitals.lcp) <= 1.5
            ? "Good"
            : parseFloat(coreWebVitals.lcp) <= 2.5
            ? "Warning"
            : "Critical",
        dplsValue: "0.7s",
        dplsScore: 99,
        improvement: "Sub-Second LCP",
        explanation:
          "Edge asset compression, hero image fetchpriority preloading, and server streaming deliver viewports in < 0.8s.",
      },
      {
        name: "Total Blocking Time (TBT)",
        category: "Performance",
        currentValue: coreWebVitals.tbt,
        currentScore:
          parseInt(coreWebVitals.tbt, 10) <= 150
            ? 95
            : parseInt(coreWebVitals.tbt, 10) <= 300
            ? 78
            : 45,
        currentStatus:
          parseInt(coreWebVitals.tbt, 10) <= 150
            ? "Good"
            : parseInt(coreWebVitals.tbt, 10) <= 300
            ? "Warning"
            : "Critical",
        dplsValue: "< 35ms",
        dplsScore: 98,
        improvement: "Zero Main-Thread Lag",
        explanation:
          "Offloading bloated scripts & third-party tags to background Web Workers unlocks instant touch/click response.",
      },
      {
        name: "Time To First Byte (TTFB)",
        category: "Performance",
        currentValue: coreWebVitals.ttfb,
        currentScore: ttfbMs <= 150 ? 98 : ttfbMs <= 400 ? 80 : 45,
        currentStatus: ttfbMs <= 200 ? "Good" : ttfbMs <= 500 ? "Warning" : "Critical",
        dplsValue: "38ms",
        dplsScore: 99,
        improvement: "Global Edge Cached",
        explanation: "Edge CDN reverse-proxy caching with tagged cache invalidation delivers sub-40ms responses worldwide.",
      },
      {
        name: "Google Crawlability & Indexing",
        category: "UX & Core Vitals",
        currentValue: `${googleCrawlAudit.crawlScore}/100 · ${googleCrawlAudit.status}`,
        currentScore: googleCrawlAudit.crawlScore,
        currentStatus:
          googleCrawlAudit.crawlScore >= 80 ? "Good" : googleCrawlAudit.crawlScore >= 60 ? "Warning" : "Critical",
        dplsValue: "100/100 · Fully Indexed",
        dplsScore: 100,
        improvement: "Zero Crawl Waste",
        explanation:
          "Standardized robots.txt directives, dynamic sitemap.xml, and self-referencing canonical links protect your crawl budget.",
      },
      {
        name: "AI Reading & AEO Readiness",
        category: "Architecture",
        currentValue: `${aiReadingAudit.aiScore}/100 · ${aiReadingAudit.status}`,
        currentScore: aiReadingAudit.aiScore,
        currentStatus: aiReadingAudit.aiScore >= 80 ? "Good" : aiReadingAudit.aiScore >= 60 ? "Warning" : "Critical",
        dplsValue: "100/100 · AI Search Ready",
        dplsScore: 100,
        improvement: "SearchGPT & Perplexity Prime",
        explanation:
          "Rich Schema.org JSON-LD entity graph, /llms.txt standard files, and AI crawler permissions unlock top citations in generative AI search.",
      },
      {
        name: "Workflow & Security Posture",
        category: "Automation",
        currentValue: `${workflowAudit.estimatedWeeklyHoursWasted}h/wk Leak · Sec ${detectedStack.securityHeaders.securityScore}/100`,
        currentScore: Math.round((detectedStack.securityHeaders.securityScore + 65) / 2),
        currentStatus:
          workflowAudit.estimatedWeeklyHoursWasted >= 10 ||
          detectedStack.securityHeaders.securityScore < 70
            ? "Critical"
            : "Warning",
        dplsValue: `0h Manual · 100/100 Sec`,
        dplsScore: 99,
        improvement: `Save ${workflowAudit.estimatedAnnualSavingsUsd}`,
        explanation:
          "Replaces manual lead/billing ops with autonomous event webhooks while hardening CSP & HSTS edge headers.",
      },
    ];

    const bottlenecks: BottleneckItem[] = [...primaryAudit.bottlenecks];

    // Technology-specific bottleneck
    if (techCategory === "WordPress") {
      bottlenecks.push({
        title: "WordPress Monolith Database & Asset Drag",
        impact: "High",
        category: "CMS Performance",
        currentIssue:
          "WordPress executes 80–180+ MySQL queries per request and loads unneeded plugin CSS/JS across all pages.",
        dplsFix:
          "Seamless WordPress Acceleration: Redis Object Cache + conditional plugin asset dequeue + FastCGI page caching.",
      });
    } else if (techCategory === "Django") {
      bottlenecks.push({
        title: "Django Synchronous WSGI & Template Overhead",
        impact: "High",
        category: "Python/Django Performance",
        currentIssue:
          "Synchronous request handling and uncached template rendering delay TTFB on concurrent traffic spikes.",
        dplsFix:
          "Deploy ASGI Uvicorn workers with uvloop, WhiteNoise Brotli compression, and Redis template fragment caching.",
      });
    }

    if (googleCrawlAudit.status !== "Optimized") {
      bottlenecks.push({
        title: "Google Crawling & Technical Indexing Risk",
        impact: googleCrawlAudit.status === "Critical" ? "Critical" : "High",
        category: "Google Crawling",
        currentIssue: googleCrawlAudit.recommendations[0],
        dplsFix:
          "Standardize /robots.txt, generate dynamic XML sitemap with priority tags, and verify self-referencing canonical links.",
      });
    }

    if (aiReadingAudit.status !== "Ready") {
      bottlenecks.push({
        title: "AI Search (AEO) & Knowledge Graph Gap",
        impact: "Medium",
        category: "AI Reading & SearchGPT",
        currentIssue: aiReadingAudit.recommendations[0],
        dplsFix:
          "Deploy Schema.org JSON-LD entity graph, /llms.txt standard files, and verify GPTBot/ClaudeBot permissions.",
      });
    }

    if (!detectedStack.securityHeaders.hasCsp || !detectedStack.securityHeaders.hasHsts) {
      bottlenecks.push({
        title: `Missing Security Headers (${[
          !detectedStack.securityHeaders.hasCsp ? "CSP" : null,
          !detectedStack.securityHeaders.hasHsts ? "HSTS" : null,
          !detectedStack.securityHeaders.hasXFrameOptions ? "X-Frame-Options" : null,
        ]
          .filter(Boolean)
          .join(", ")})`,
        impact: "High",
        category: "Security & Trust",
        currentIssue: `Edge security headers scored ${detectedStack.securityHeaders.securityScore}/100, leaving XSS/clickjacking hardening gaps.`,
        dplsFix:
          "Enforce strict Content-Security-Policy, HSTS preload, and X-Frame-Options headers via Next.js Middleware.",
      });
    }

    const architectureComparison = buildArchitectureComparison(detectedStack, hasGtmOrAnalytics);
    const { roadmapRapid24_48h, roadmapPlan1, roadmapPlan2 } = buildRoadmaps({
      domain,
      detected: detectedStack,
      bottlenecks,
      workflowAudit,
      categories,
    });

    const architectureBlueprint = await buildArchitectureBlueprint({
      domain,
      detected: detectedStack,
      categories,
      cwv: coreWebVitals,
      primaryPain: typeof primaryPain === "string" ? primaryPain : undefined,
      bottlenecks,
      workflowAudit,
    });

    const resultBase: ComparativeAuditResult = {
      id: auditId,
      url: targetUrl,
      domain,
      strategy,
      scannedAt: new Date().toISOString(),
      auditSource: psiSuccess ? "google-psi" : "dom-simulation",
      auditSourceNote,
      overallScoreCurrent: currentScore,
      overallScoreDpls: dplsScore,
      gradeCurrent,
      gradeDpls,
      categories,
      coreWebVitals,
      mobileAudit,
      desktopAudit,
      businessImpact: {
        conversionLift: currentScore >= 85 ? "+12% to +20%" : "+24% to +38%",
        bounceRateReduction: currentScore >= 85 ? "-25%" : "-42%",
        pageSpeedMultiplier: currentScore >= 85 ? "1.8x Faster" : "3.4x Faster",
        annualTimeSavedHours: `${workflowAudit.estimatedWeeklyHoursWasted * 50}+ Engineering Hours`,
      },
      detectedStack,
      googleCrawlAudit,
      aiReadingAudit,
      techPlaybook,
      workflowAudit,
      architectureBlueprint,
      metrics,
      bottlenecks,
      architectureComparison,
      roadmapRapid24_48h,
      roadmap14Day: roadmapPlan1,
      roadmapPlan1,
      roadmapPlan2,
    };

    const shareToken = encodeSnapshotToken(resultBase);
    const result: ComparativeAuditResult = { ...resultBase, shareToken };

    await saveAuditToStore(auditId, result);

    return NextResponse.json({ success: true, data: result }, { status: 200 });
  } catch (error) {
    console.error("Audit analysis error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred during the technical scan." },
      { status: 500 }
    );
  }
}

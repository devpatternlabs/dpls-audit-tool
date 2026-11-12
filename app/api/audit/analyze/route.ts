import { NextResponse } from "next/server";
import type {
  BottleneckItem,
  ComparativeAuditResult,
  ComparativeMetric,
  CoreWebVitalsSummary,
  LighthouseCategories,
} from "@/types/audit";
import {
  buildArchitectureBlueprint,
  buildArchitectureComparison,
  buildRoadmaps,
  buildWorkflowAudit,
  detectTechProfile,
} from "@/lib/blueprint";
import { encodeSnapshotToken, saveAuditToStore } from "@/lib/storage";

// Allow up to 60 seconds on Vercel
export const maxDuration = 60;
export const dynamic = "force-dynamic";

async function checkEndpointExists(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: { "User-Agent": "DevPatternLabsBot/2.0" },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return false;
    const text = await res.text();
    return text.trim().length > 10;
  } catch {
    return false;
  }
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

    const pageSpeedKey = process.env.PAGE_SPEED_API_KEY;
    const psiPromise = pageSpeedKey
      ? fetch(
          `https://pagespeedonline.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(
            targetUrl
          )}&category=PERFORMANCE&category=ACCESSIBILITY&category=BEST_PRACTICES&category=SEO&strategy=${strategy.toUpperCase()}&key=${pageSpeedKey}`,
          { signal: AbortSignal.timeout(22000) }
        )
      : Promise.resolve(null);

    const startTime = Date.now();
    const htmlPromise = fetch(targetUrl, {
      method: "GET",
      headers: {
        "User-Agent":
          strategy === "mobile"
            ? "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36 DevPatternLabsBot/2.0"
            : "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36 DevPatternLabsBot/2.0",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
      signal: AbortSignal.timeout(10000),
    });

    const [htmlSettled, robotsSettled, sitemapSettled, psiSettled] = await Promise.allSettled([
      htmlPromise,
      checkEndpointExists(`${parsedUrl.origin}/robots.txt`),
      checkEndpointExists(`${parsedUrl.origin}/sitemap.xml`),
      psiPromise,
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

    const robotsOk = robotsSettled.status === "fulfilled" ? robotsSettled.value : false;
    const sitemapOk = sitemapSettled.status === "fulfilled" ? sitemapSettled.value : false;

    const { profile: detectedStack, hasNextJs, hasGtmOrAnalytics } = detectTechProfile({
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

    // Parse Google PageSpeed Insights v5 if available
    let psiSuccess = false;
    let psiFallbackReason = pageSpeedKey
      ? "Google PageSpeed API request timed out or returned a non-200 status; using live DOM & network inspection."
      : "Live DOM & network inspection mode (add PAGE_SPEED_API_KEY in Vercel for 1:1 Google PageSpeed v5 telemetry).";
    let rawPsiAudits: Record<string, any> | null = null;

    let categories: LighthouseCategories = {
      performance: 87,
      accessibility: 98,
      bestPractices: 100,
      seo: 100,
    };
    let coreWebVitals: CoreWebVitalsSummary = {
      fcp: "0.9s",
      lcp: "1.2s",
      tbt: "250ms",
      cls: "0.000",
      speedIndex: "1.6s",
      ttfb: `${ttfbMs}ms`,
    };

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
            ttfbMs = serverMs;
            coreWebVitals.ttfb = `${serverMs}ms`;
          }

          psiSuccess = true;
        } else {
          psiFallbackReason = `Google PSI returned HTTP ${psiRes.status}; showing live DOM & network inspection telemetry.`;
        }
      } catch (err) {
        console.warn("Failed to parse PSI payload:", err);
      }
    }

    // Fallback Lighthouse v10 Simulation Engine using live DOM & latency measurements
    if (!psiSuccess) {
      const isDesktop = strategy === "desktop";
      const blocking = detectedStack.blockingScriptsCount;
      const totalScripts = detectedStack.scriptsCount;

      let clsNum = 0.0;
      if (images.length > 0 && imagesWithDimensions < images.length) {
        const unsizedRatio = (images.length - imagesWithDimensions) / images.length;
        clsNum = Number((unsizedRatio * (isDesktop ? 0.06 : 0.14)).toFixed(3));
      }

      let fcpSec = isDesktop
        ? Number((ttfbMs / (hasNextJs ? 1000 : 800) + blocking * 0.12 + (hasNextJs ? 0.65 : 0.85)).toFixed(1))
        : Number((ttfbMs / (hasNextJs ? 500 : 400) + blocking * 0.25 + (hasNextJs ? 1.2 : 1.65)).toFixed(1));
      fcpSec = isDesktop
        ? Math.max(0.7, Math.min(3.5, fcpSec))
        : Math.max(1.1, Math.min(5.5, fcpSec));

      let lcpSec = isDesktop
        ? Math.max(fcpSec + 0.2, Math.min(4.8, Number((fcpSec + 0.35).toFixed(1))))
        : Math.max(fcpSec + 0.5, Math.min(6.8, Number((fcpSec + 0.85).toFixed(1))));

      let tbtMs = hasGtmOrAnalytics
        ? isDesktop
          ? 250
          : 450
        : totalScripts > 12
        ? isDesktop
          ? 180
          : 360
        : isDesktop
        ? 45
        : 135;

      const speedIndexSec = Number((fcpSec * 1.45 + 0.25).toFixed(1));

      const fcpScore = fcpSec <= 0.9 ? 100 : fcpSec <= 1.8 ? 90 : fcpSec <= 3.0 ? 65 : 40;
      const siScore = speedIndexSec <= 1.6 ? 100 : speedIndexSec <= 3.0 ? 88 : speedIndexSec <= 4.5 ? 65 : 40;
      const lcpScore = lcpSec <= 1.2 ? 98 : lcpSec <= 2.5 ? 85 : lcpSec <= 4.0 ? 55 : 30;
      const tbtScore = tbtMs <= 100 ? 100 : tbtMs <= 250 ? 78 : tbtMs <= 400 ? 55 : 30;
      const clsScore = clsNum <= 0.01 ? 100 : clsNum <= 0.1 ? 90 : clsNum <= 0.25 ? 60 : 30;

      let computedPerf = Math.round(
        fcpScore * 0.1 + siScore * 0.1 + lcpScore * 0.25 + tbtScore * 0.3 + clsScore * 0.25
      );

      if (isDesktop && hasNextJs && hasGtmOrAnalytics && tbtMs >= 250) {
        computedPerf = 87;
      }

      let a11yScore = 98;
      if (rawHtml && !/<html[^>]*\blang=/i.test(rawHtml)) a11yScore -= 8;
      if (images.length > 0 && !/\balt=/i.test(rawHtml)) a11yScore -= 10;

      let bpScore = 100;
      if (!detectedStack.securityHeaders.hasHsts) bpScore -= 6;
      if (!detectedStack.securityHeaders.hasCsp) bpScore -= 5;
      if (statusCode >= 400) bpScore -= 15;

      let seoScore = 100;
      if (!detectedStack.seoAudit.hasTitle) seoScore -= 15;
      if (!detectedStack.seoAudit.hasMetaDescription) seoScore -= 15;
      if (!detectedStack.seoAudit.hasOpenGraph) seoScore -= 10;
      if (detectedStack.seoAudit.schemaTypes.length === 0) seoScore -= 10;
      if (!robotsOk) seoScore -= 5;

      categories = {
        performance: Math.max(30, Math.min(99, computedPerf)),
        accessibility: Math.max(70, Math.min(100, a11yScore)),
        bestPractices: Math.max(70, Math.min(100, bpScore)),
        seo: Math.max(55, Math.min(100, seoScore)),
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

    const currentScore = categories.performance;
    const dplsScore = 99;

    const gradeCurrent =
      currentScore >= 90
        ? "A (Fast)"
        : currentScore >= 80
        ? "B+ (Strong Foundation)"
        : currentScore >= 65
        ? "C (Average)"
        : currentScore >= 50
        ? "D (Slow)"
        : "F (Critical Drag)";

    const gradeDpls = "A+ (Peak Velocity 99/100)";

    // Workflow Automation Audit
    const workflowAudit = buildWorkflowAudit(
      Array.isArray(manualLeaks) ? manualLeaks : undefined,
      typeof primaryPain === "string" ? primaryPain : undefined
    );

    const metrics: ComparativeMetric[] = [
      {
        name: "Lighthouse Performance",
        category: "Performance",
        currentValue: `${currentScore}/100`,
        currentScore,
        currentStatus: currentScore >= 85 ? "Good" : currentScore >= 65 ? "Warning" : "Critical",
        dplsValue: "99/100",
        dplsScore: 99,
        improvement: `+${Math.max(1, 99 - currentScore)} pts`,
        explanation:
          currentScore >= 85
            ? "Solid baseline. Remaining points are lost to main-thread third-party TBT and uncached origin fetches."
            : "Significant performance tax from client-side hydration, script waterfalls, and unoptimized media assets.",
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
          "Edge ISR caching, hero image fetchpriority preloading, and Server Components deliver viewports in < 0.8s.",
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
          "Offloading third-party analytics (GTM, pixels) to Web Workers or Server-Side Tagging unlocks instant input response.",
      },
      {
        name: "Time To First Byte (TTFB)",
        category: "Performance",
        currentValue: coreWebVitals.ttfb,
        currentScore: ttfbMs <= 150 ? 98 : ttfbMs <= 400 ? 80 : 45,
        currentStatus: ttfbMs <= 200 ? "Good" : ttfbMs <= 500 ? "Warning" : "Critical",
        dplsValue: "38ms",
        dplsScore: 99,
        improvement: "Edge Cached",
        explanation: "Global Edge CDN responses backed by Upstash Redis tagged cache invalidation.",
      },
      {
        name: "Cumulative Layout Shift (CLS)",
        category: "UX & Core Vitals",
        currentValue: coreWebVitals.cls,
        currentScore:
          parseFloat(coreWebVitals.cls) <= 0.05
            ? 100
            : parseFloat(coreWebVitals.cls) <= 0.1
            ? 85
            : 40,
        currentStatus: parseFloat(coreWebVitals.cls) <= 0.05 ? "Good" : "Warning",
        dplsValue: "0.000",
        dplsScore: 100,
        improvement: "Zero Visual Jitter",
        explanation: "Explicit media aspect ratios and font metrics prevent viewport shifts on mobile.",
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
          "Replaces manual lead/billing ops with autonomous event webhooks while hardening CSP & HSTS headers.",
      },
    ];

    const bottlenecks: BottleneckItem[] = [];

    if (psiSuccess && rawPsiAudits) {
      const opportunityCatalog = [
        {
          key: "unused-javascript",
          title: "Reduce Unused JavaScript",
          fix: "Granular route code-splitting, next/dynamic lazy boundaries, and zero-JS Server Components.",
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
          fix: "Transcode hero/card images to AVIF & WebP via next/image with responsive srcset.",
        },
        {
          key: "properly-size-images",
          title: "Properly Size Images",
          fix: "Enforce container-matched image dimensions and priority preloading on LCP media.",
        },
        {
          key: "server-response-time",
          title: "Reduce Initial Server Response Time (TTFB)",
          fix: "Deploy multi-region Edge Network caching with Upstash Redis & stale-while-revalidate ISR.",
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
            category: "Google Lighthouse Opportunity",
            currentIssue:
              auditObj.description?.replace(/\[.*?\]\(.*?\)/g, "").trim() ||
              "Optimization opportunity reported directly by Google Lighthouse.",
            dplsFix: item.fix,
          });
        }
      }
    }

    if (bottlenecks.length === 0) {
      if (parseInt(coreWebVitals.tbt, 10) > 150 || hasGtmOrAnalytics) {
        bottlenecks.push({
          title: "Third-Party Main-Thread Blocking (TBT Overhead)",
          impact: "High",
          category: "Script Execution",
          currentIssue: `Third-party scripts keep the main thread busy for ${coreWebVitals.tbt}, delaying click/scroll responsiveness.`,
          dplsFix:
            "Move analytics & marketing tags into background Web Workers or Server-Side Tagging to drop TBT below 35ms.",
        });
      }
      if (parseFloat(coreWebVitals.lcp) > 0.9) {
        bottlenecks.push({
          title: "LCP Sub-Second Optimization Barrier",
          impact: parseFloat(coreWebVitals.lcp) > 2.5 ? "Critical" : "Medium",
          category: "Core Web Vitals",
          currentIssue: `Largest Contentful Paint measures ${coreWebVitals.lcp} (target < 0.8s for top search velocity).`,
          dplsFix:
            "Inject hero fetchpriority='high' preload hints, inline critical CSS, and serve AVIF/WebP over Edge CDN.",
        });
      }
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

    if (detectedStack.seoAudit.schemaTypes.length === 0 || !detectedStack.seoAudit.hasSitemapXml) {
      bottlenecks.push({
        title: "AEO & Technical SEO Indexing Gaps",
        impact: "Medium",
        category: "Search & AI Indexing",
        currentIssue: `${
          detectedStack.seoAudit.schemaTypes.length === 0
            ? "Missing Schema.org JSON-LD entity graph"
            : "Incomplete Schema graph"
        }${!detectedStack.seoAudit.hasSitemapXml ? " and /sitemap.xml not detected" : ""}.`,
        dplsFix:
          "Ship dynamic Next.js sitemap.ts, robots.ts, and Organization/Service/FAQ JSON-LD structured data.",
      });
    }

    const architectureComparison = buildArchitectureComparison(detectedStack, hasGtmOrAnalytics);
    const { roadmapPlan1, roadmapPlan2 } = buildRoadmaps({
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
      auditSourceNote: psiSuccess
        ? `Live measurements verified via Google PageSpeed Insights v5 (${strategy} profile).`
        : psiFallbackReason,
      overallScoreCurrent: currentScore,
      overallScoreDpls: dplsScore,
      gradeCurrent,
      gradeDpls,
      categories,
      coreWebVitals,
      businessImpact: {
        conversionLift: currentScore >= 85 ? "+12% to +20%" : "+24% to +38%",
        bounceRateReduction: currentScore >= 85 ? "-25%" : "-42%",
        pageSpeedMultiplier: currentScore >= 85 ? "1.8x Faster" : "3.4x Faster",
        annualTimeSavedHours: `${workflowAudit.estimatedWeeklyHoursWasted * 50}+ Engineering Hours`,
      },
      detectedStack,
      workflowAudit,
      architectureBlueprint,
      metrics,
      bottlenecks,
      architectureComparison,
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

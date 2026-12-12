"use client";

import React, { useState } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Download,
  ExternalLink,
  Gauge,
  Globe,
  Layers,
  MailCheck,
  Monitor,
  RefreshCw,
  Rocket,
  Search,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Star,
  Unlock,
  Zap,
} from "lucide-react";
import {
  AuditDiagnosticsPanel,
  AuditSourceBanner,
  UnlockedArchitectureBlueprint,
} from "@/components/BlueprintReportSections";
import { PageSpeedResultsView } from "@/components/PageSpeedResultsView";
import { BRAND_NAME, CALENDLY_URL } from "@/lib/site";
import { WORKFLOW_LEAK_OPTIONS } from "@/lib/workflow-options";
import type { ComparativeAuditResult, SelectedPlanType } from "@/types/audit";

const STACK_BENCHMARKS = [
  {
    id: "nextjs",
    name: "Next.js",
    badge: "App Router / RSC",
    beforeScore: "38 – 52",
    beforeNum: 44,
    afterScore: "94 – 98",
    afterNum: 96,
    turnaround: "24 Hours",
    lcpGain: "3.4s → 0.8s",
    tbtGain: "480ms → 20ms",
    interventions: [
      "React Server Components streaming & selective client boundaries",
      "Turbopack route chunk splitting & tree-shaken barrel imports",
      "Edge ISR caching with next/image AVIF/WebP priority hints",
      "Deferred analytics / GTM via background web workers",
    ],
  },
  {
    id: "wordpress",
    name: "WordPress",
    badge: "WooCommerce / CMS",
    beforeScore: "28 – 46",
    beforeNum: 36,
    afterScore: "90 – 95",
    afterNum: 93,
    turnaround: "24–48 Hours",
    lcpGain: "4.8s → 1.1s",
    tbtGain: "640ms → 35ms",
    interventions: [
      "Redis Object Caching to eliminate 120+ redundant MySQL queries",
      "Selective plugin CSS/JS dequeue on non-essential templates",
      "Zero-breakage critical CSS inlining & Cloudflare Edge caching",
      "Schema.org JSON-LD + /llms.txt setup without touching shop checkout",
    ],
  },
  {
    id: "django",
    name: "Python / Django",
    badge: "Async / SaaS",
    beforeScore: "41 – 55",
    beforeNum: 47,
    afterScore: "92 – 96",
    afterNum: 94,
    turnaround: "24–48 Hours",
    lcpGain: "3.1s → 0.9s",
    tbtGain: "390ms → 25ms",
    interventions: [
      "Uvicorn ASGI workers + Postgres PgBouncer connection pooling",
      "WhiteNoise Brotli compression & Redis template fragment caching",
      "N+1 ORM query elimination with select_related / prefetch_related",
      "Non-blocking font preloads & strict edge security headers",
    ],
  },
  {
    id: "laravel",
    name: "Laravel (PHP)",
    badge: "Octane / Livewire",
    beforeScore: "35 – 50",
    beforeNum: 42,
    afterScore: "91 – 95",
    afterNum: 93,
    turnaround: "24–48 Hours",
    lcpGain: "3.9s → 1.0s",
    tbtGain: "520ms → 30ms",
    interventions: [
      "Laravel Octane (Swoole) worker concurrency & route/config cache",
      "Eloquent N+1 eager loading & Redis session/query caching",
      "Vite bundle splitting & render-blocking script deferral",
      "Automated sitemap & canonical integrity enforcement",
    ],
  },
  {
    id: "react",
    name: "React SPA",
    badge: "Vite / CRA",
    beforeScore: "30 – 48",
    beforeNum: 39,
    afterScore: "90 – 94",
    afterNum: 92,
    turnaround: "24 Hours",
    lcpGain: "4.5s → 1.1s",
    tbtGain: "610ms → 35ms",
    interventions: [
      "Route-level React.lazy() code splitting & vendor chunk isolation",
      "Pre-rendered HTML shell / SSR hydration optimization",
      "Brotli asset compression & unused polyfill removal",
      "LCP hero preload hints & explicit image aspect-ratio locking",
    ],
  },
];

export default function HomePage() {
  const [url, setUrl] = useState("");
  const [strategy] = useState<"desktop" | "mobile">("mobile");
  const [stack, setStack] = useState("Next.js (App Router / Pages Router)");
  const [database, setDatabase] = useState("PostgreSQL / Supabase / Neon");
  const [painPoint, setPainPoint] = useState("performance");
  const [manualLeaks, setManualLeaks] = useState<string[]>(["lead-routing", "slow-queries"]);
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);
  const [activeShowcaseStack, setActiveShowcaseStack] = useState("nextjs");
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [auditResult, setAuditResult] = useState<ComparativeAuditResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // 3-Plan Marketing selection & Lead capture state
  const [selectedPlan, setSelectedPlan] = useState<SelectedPlanType>("rapid24_48h");
  const [leadForm, setLeadForm] = useState({ name: "", email: "", phone: "", company: "" });
  const [isCapturing, setIsCapturing] = useState(false);
  const [captureError, setCaptureError] = useState<string | null>(null);
  const [leadUnlocked, setLeadUnlocked] = useState(false);
  const [captureFeedback, setCaptureFeedback] = useState<{
    message: string;
    emailSent: boolean;
    shareUrl: string;
  } | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const scanSteps = [
    "Measuring origin TTFB, Google Crawling (/robots.txt, /sitemap.xml) & security headers...",
    "Inspecting DOM hydration & technology fingerprints (Next.js, Django, WordPress, Laravel, PHP, React)...",
    "Collecting live Google PageSpeed telemetry & Schema.org JSON-LD AI Reading entity graphs...",
    "Mapping workflow automation leaks & database caching bottlenecks...",
    "Compiling Custom Architecture Blueprint & 24–48h Rapid / 14-Day Sprint Roadmaps...",
  ];

  const quickTests = [
    { label: "devpatternlabs.com", url: "https://devpatternlabs.com", stack: "Next.js (App Router / Pages Router)" },
    { label: "WordPress Site", url: "https://wordpress.org", stack: "WordPress / WooCommerce" },
    { label: "Django Web App", url: "https://www.djangoproject.com", stack: "Python / Django Web App" },
    { label: "Laravel Platform", url: "https://laravel.com", stack: "Laravel (PHP)" },
  ];

  const toggleLeak = (id: string) => {
    setManualLeaks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const getFallbackShareUrl = (audit: ComparativeAuditResult) => {
    const base = typeof window !== "undefined" ? window.location.origin : "";
    const tokenPart = audit.shareToken ? `?s=${encodeURIComponent(audit.shareToken)}` : "";
    return `${base}/report/${audit.id}${tokenPart}`;
  };

  const handleStartScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setError(null);
    setCaptureError(null);
    setIsScanning(true);
    setScanStep(0);
    setAuditResult(null);
    setLeadUnlocked(false);
    setCaptureFeedback(null);

    const interval = setInterval(() => {
      setScanStep((prev) => (prev < scanSteps.length - 1 ? prev + 1 : prev));
    }, 1100);

    try {
      const res = await fetch("/api/audit/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url,
          stack,
          database,
          primaryPain: painPoint,
          manualLeaks,
          strategy,
        }),
      });

      const data = await res.json();
      clearInterval(interval);

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to analyze target website.");
      }

      setScanStep(scanSteps.length - 1);
      setTimeout(() => {
        setAuditResult(data.data);
        setIsScanning(false);
      }, 450);
    } catch (err: any) {
      clearInterval(interval);
      setIsScanning(false);
      setError(err.message || "An unexpected error occurred. Please verify the URL and try again.");
    }
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadForm.email.trim() || !auditResult) return;

    setCaptureError(null);
    setIsCapturing(true);

    try {
      const computedShareUrl = getFallbackShareUrl(auditResult);
      const res = await fetch("/api/audit/capture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: leadForm.name,
          email: leadForm.email,
          phone: leadForm.phone,
          company: leadForm.company,
          url: auditResult.url,
          auditId: auditResult.id,
          currentScore: auditResult.overallScoreCurrent,
          dplsScore: auditResult.overallScoreDpls,
          bottlenecks: auditResult.bottlenecks,
          selectedPlan,
          manualLeaks: auditResult.workflowAudit?.manualLeaks || manualLeaks,
          weeklyHoursWasted: auditResult.workflowAudit?.estimatedWeeklyHoursWasted || 0,
          shareToken: auditResult.shareToken,
          shareUrl: computedShareUrl,
          auditResult,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Unable to unlock blueprint right now.");
      }

      setLeadUnlocked(true);
      if (typeof window !== "undefined") {
        (window as unknown as { dataLayer: Record<string, unknown>[] }).dataLayer =
          (window as unknown as { dataLayer: Record<string, unknown>[] }).dataLayer || [];
        (window as unknown as { dataLayer: Record<string, unknown>[] }).dataLayer.push({
          event: "generate_lead",
          form_name: "audit_blueprint_capture",
          lead_source: "audit.devpatternlabs.com",
          selected_plan: selectedPlan,
          domain: auditResult.domain,
        });
      }
      setCaptureFeedback({
        message:
          data.message ||
          "Your personalized comparative blueprint and execution roadmap are ready.",
        emailSent: Boolean(data.emailSent),
        shareUrl: data.shareUrl || computedShareUrl,
      });

      confetti({
        particleCount: 95,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#10b981", "#38bdf8", "#2563eb", "#0284c7"],
      });
    } catch (err: any) {
      setCaptureError(err.message || "Submission failed. Please try again.");
    } finally {
      setIsCapturing(false);
    }
  };

  const handleCopyShareLink = () => {
    if (!auditResult) return;
    const shareUrl = captureFeedback?.shareUrl || getFallbackShareUrl(auditResult);
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleDownloadPdf = () => {
    window.print();
  };

  const activeShowcase =
    STACK_BENCHMARKS.find((s) => s.id === activeShowcaseStack) || STACK_BENCHMARKS[0];

  const mobilePerfScore =
    auditResult?.mobileAudit?.overallScore ??
    (auditResult?.strategy === "mobile" ? auditResult.overallScoreCurrent : 99);
  const desktopPerfScore =
    auditResult?.desktopAudit?.overallScore ??
    (auditResult?.strategy === "desktop" ? auditResult.overallScoreCurrent : 99);
  const hasUnder50Score = Boolean(
    auditResult && (mobilePerfScore <= 50 || desktopPerfScore <= 50)
  );

  return (
    <div className="pt-8 sm:pt-12 pb-20 relative min-h-screen bg-[#f8fafc]">
      {/* Light Clean Background with Subtle Dot Matrix & Radiant Blue Gradient Auras */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden no-print">
        <div className="absolute inset-0 bg-dot-matrix-light opacity-60" />
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-gradient-to-b from-sky-200/35 via-blue-100/25 to-transparent blur-[140px]" />
        <div className="absolute top-44 -left-40 w-[500px] h-[500px] rounded-full bg-blue-100/35 blur-[140px]" />
        <div className="absolute top-60 -right-40 w-[500px] h-[500px] rounded-full bg-emerald-100/35 blur-[140px]" />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Print-only Executive Cover Header */}
        {auditResult && (
          <div className="print-only mb-6 pb-4 border-b border-slate-300">
            <div className="text-xs font-mono uppercase tracking-wider text-blue-700 font-bold">
              PatternAudit by {BRAND_NAME} • Executive Technical Teardown
            </div>
            <h2 className="text-2xl font-black text-slate-900 mt-1">
              Comparative Audit Report: {auditResult.domain}
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              URL: {auditResult.url} · Mobile Score: {mobilePerfScore}/100 · Desktop Score: {desktopPerfScore}/100 · Scanned:{" "}
              {new Date(auditResult.scannedAt).toLocaleString()} · Audit ID: {auditResult.id}
            </p>
          </div>
        )}

        {/* ==============================================================
            HERO VALUE PROPOSITION (CRISP, FOCUSED ABOVE THE FOLD)
            ============================================================== */}
        <section className="text-center space-y-5 max-w-4xl mx-auto pt-2 sm:pt-4 no-print">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white text-blue-700 text-xs font-mono font-semibold border border-blue-200/80 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Dev Pattern Labs • Dual Google PageSpeed &amp; AI Audit Engine</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-black tracking-tight text-slate-900 leading-[1.12]">
            Free Website{" "}
            <span className="italic text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-600">
              Speed, Crawl &amp; AI
            </span>{" "}
            Audit
          </h1>

          <p className="text-slate-600 text-sm sm:text-base lg:text-lg leading-relaxed max-w-2xl mx-auto font-normal">
            Check mobile and desktop speed, crawl health, and AI readability—and get a written, fixed-price fix plan.
          </p>

          {/* Sleek Trust Pill Strip */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 pt-1 text-xs font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200/90 shadow-xs">
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>Mobile + Desktop PSI v5</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200/90 shadow-xs">
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>Crawl &amp; Canonical Seal</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200/90 shadow-xs">
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>Schema JSON-LD &amp; /llms.txt</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200/90 shadow-xs">
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>24–48h Turnaround</span>
            </span>
          </div>
        </section>

        {/* ==============================================================
            INTERACTIVE SCANNER WORKBENCH (CLEAN PROGRESSIVE DISCLOSURE)
            ============================================================== */}
        <section id="audit" className="mt-8 max-w-3xl mx-auto no-print">
          <form
            onSubmit={handleStartScan}
            className="p-5 sm:p-7 rounded-3xl bg-white border border-slate-200/90 shadow-xl shadow-slate-200/40 space-y-5"
          >
            {/* URL Input & Run Button */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 group">
                <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 group-focus-within:text-blue-600 transition" />
                <input
                  type="text"
                  placeholder="Enter website URL (e.g. https://yourcompany.com)"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  disabled={isScanning}
                  className="w-full pl-11 pr-4 py-3.5 bg-slate-50/90 rounded-2xl border border-slate-200 text-slate-900 placeholder-slate-400 text-sm font-medium focus:outline-none focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-500/10 transition"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={isScanning || !url.trim()}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl btn-dpls-primary font-bold text-sm disabled:opacity-50 flex-shrink-0 cursor-pointer"
              >
                {isScanning ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                    <span>Running Audit...</span>
                  </>
                ) : (
                  <>
                    <span>Analyze Website</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>

            {/* Bottom Utility Row: Quick Benchmarks + Collapsible Context Toggle */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="text-slate-500 font-medium mr-0.5">Try:</span>
                {quickTests.map((t) => (
                  <button
                    key={t.label}
                    type="button"
                    onClick={() => {
                      setUrl(t.url);
                      setStack(t.stack);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-slate-100/80 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 text-slate-700 font-mono text-[11px] border border-slate-200/80 transition cursor-pointer"
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowAdvancedOptions(!showAdvancedOptions)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-700 transition self-start sm:self-auto cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-blue-600" />
                <span>{showAdvancedOptions ? "Hide Stack Context" : "Customize Stack & Leaks"}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    showAdvancedOptions ? "rotate-180" : ""
                  }`}
                />
              </button>
            </div>

            {/* Collapsible Optional Context Drawer */}
            {showAdvancedOptions && (
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="block mb-1.5 font-mono text-[11px] text-slate-600 font-semibold">
                      Frontend Technology
                    </label>
                    <select
                      value={stack}
                      onChange={(e) => setStack(e.target.value)}
                      disabled={isScanning}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white text-xs font-medium"
                    >
                      <option value="Next.js (App Router / Pages Router)">Next.js (App Router / Pages Router)</option>
                      <option value="WordPress / WooCommerce">WordPress / WooCommerce (Seamless 0-Breakage)</option>
                      <option value="Python / Django Web App">Python / Django Web App</option>
                      <option value="Laravel (PHP)">Laravel (PHP Framework)</option>
                      <option value="PHP (Vanilla / Custom / Legacy)">PHP (Vanilla / Custom / Legacy)</option>
                      <option value="React SPA (Vite / CRA)">React SPA (Vite / CRA)</option>
                      <option value="Custom HTML5 / CSS / Vanilla JS">Custom HTML5 / CSS / Vanilla JS</option>
                      <option value="Shopify / Webflow / Headless CMS">Shopify / Webflow / Headless CMS</option>
                    </select>
                  </div>
                  <div>
                    <label className="block mb-1.5 font-mono text-[11px] text-slate-600 font-semibold">
                      Database / Storage Layer
                    </label>
                    <select
                      value={database}
                      onChange={(e) => setDatabase(e.target.value)}
                      disabled={isScanning}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white text-xs font-medium"
                    >
                      <option value="PostgreSQL / Supabase / Neon">PostgreSQL / Supabase / Neon</option>
                      <option value="MySQL / PlanetScale">MySQL / PlanetScale</option>
                      <option value="MongoDB / Atlas">MongoDB / Atlas</option>
                      <option value="Airtable / Google Sheets / None">Airtable / Google Sheets / None</option>
                    </select>
                  </div>
                  <div>
                    <label className="block mb-1.5 font-mono text-[11px] text-slate-600 font-semibold">
                      Primary Choke-Point
                    </label>
                    <select
                      value={painPoint}
                      onChange={(e) => setPainPoint(e.target.value)}
                      disabled={isScanning}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white text-xs font-medium"
                    >
                      <option value="performance">Slow Speeds &amp; Core Web Vitals</option>
                      <option value="conversion">Low Conversion / High Bounce Rate</option>
                      <option value="automation">Manual Operations &amp; Workflow Leaks</option>
                      <option value="scaling">Database Latency &amp; Scaling Limits</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-600 font-medium">
                    <span>MANUAL WORKFLOW LEAKS TO QUANTIFY (OPTIONAL)</span>
                    <span className="text-blue-700 font-semibold">{manualLeaks.length} selected</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {WORKFLOW_LEAK_OPTIONS.map((opt) => {
                      const active = manualLeaks.includes(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={isScanning}
                          onClick={() => toggleLeak(opt.id)}
                          className={`px-3 py-1.5 rounded-xl text-[11px] font-medium border transition text-left flex items-center gap-1.5 cursor-pointer ${
                            active
                              ? "bg-blue-50 border-blue-300 text-blue-900 shadow-xs"
                              : "bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                          }`}
                        >
                          <CheckCircle2
                            className={`w-3.5 h-3.5 flex-shrink-0 ${
                              active ? "text-blue-600" : "text-slate-400"
                            }`}
                          />
                          <span>{opt.shortLabel}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </form>

          {error && (
            <div className="mt-4 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2.5 shadow-sm">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 text-rose-600" />
              <span className="font-medium">{error}</span>
            </div>
          )}
        </section>

        {/* ==============================================================
            DUAL-ENGINE SCANNING PROGRESS VISUALIZER
            ============================================================== */}
        {isScanning && (
          <div className="mt-10 max-w-2xl mx-auto p-7 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-xl space-y-5 no-print">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5 text-blue-700 font-mono text-xs font-bold">
                <RefreshCw className="w-4 h-4 animate-spin text-blue-600" />
                <span>DUAL-PLATFORM DIAGNOSTIC RUNNING</span>
              </div>
              <span className="text-xs font-mono text-slate-500 font-semibold">
                Step {scanStep + 1} / {scanSteps.length}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200 flex items-center gap-2 font-semibold text-blue-900">
                <Smartphone className="w-4 h-4 text-blue-600 animate-pulse" />
                <span>Mobile PSI</span>
              </div>
              <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200 flex items-center gap-2 font-semibold text-blue-900">
                <Monitor className="w-4 h-4 text-blue-600 animate-pulse" />
                <span>Desktop PSI</span>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-center gap-2 font-semibold text-emerald-900">
                <Search className="w-4 h-4 text-emerald-600" />
                <span>Crawl Audit</span>
              </div>
              <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200 flex items-center gap-2 font-semibold text-indigo-900">
                <Bot className="w-4 h-4 text-indigo-600" />
                <span>AI / AEO</span>
              </div>
            </div>

            <p className="text-slate-900 text-sm font-semibold text-center">{scanSteps[scanStep]}</p>

            <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-200">
              <div
                className="bg-gradient-to-r from-blue-600 via-sky-500 to-emerald-500 h-full transition-all duration-700 ease-out"
                style={{ width: `${((scanStep + 1) / scanSteps.length) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* ==============================================================
            INTERACTIVE PRE-SCAN SHOWCASE (WHEN NO AUDIT IS LOADED)
            ============================================================== */}
        {!auditResult && !isScanning && (
          <div className="mt-16 space-y-16 no-print">
            {/* 1. Interactive Stack Optimization Explorer */}
            <div className="p-6 sm:p-10 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-7">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-100 pb-5">
                <div className="space-y-1.5">
                  <span className="text-xs font-mono text-blue-700 uppercase font-bold tracking-wider">
                    Interactive Engineering Benchmarks
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                    How Much We Optimize Based on Your{" "}
                    <span className="italic text-[#0284c7]">Technology</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
                    Select your framework below to inspect typical unoptimized PageSpeed scores and our target benchmarks on qualifying builds.
                  </p>
                </div>
                <span className="text-xs font-mono px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold inline-flex items-center gap-1.5 self-start md:self-auto">
                  <Clock className="w-3.5 h-3.5 text-emerald-600" />
                  <span>24–48h Fixed-Scope Fix</span>
                </span>
              </div>

              {/* Stack Selector Pills */}
              <div className="flex flex-wrap gap-2">
                {STACK_BENCHMARKS.map((item) => {
                  const isActive = item.id === activeShowcase.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveShowcaseStack(item.id)}
                      className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer border ${
                        isActive
                          ? "bg-slate-900 text-white border-slate-900 shadow-md"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      <span>{item.name}</span>
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                          isActive ? "bg-white/15 text-sky-300" : "bg-white text-slate-500 border border-slate-200"
                        }`}
                      >
                        {item.afterScore}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Selected Stack Detail View */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* Left Visual Lift Card */}
                <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-50/90 border border-slate-200/90 flex flex-col justify-between space-y-5">
                  <div className="space-y-1">
                    <span className="text-[11px] font-mono uppercase text-blue-700 font-bold">
                      {activeShowcase.badge}
                    </span>
                    <h3 className="text-xl font-black text-slate-900">
                      {activeShowcase.name} Performance Lift
                    </h3>
                  </div>

                  {/* Visual Score Bars */}
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-mono font-bold">
                        <span className="text-slate-600">Typical Unoptimized</span>
                        <span className="text-rose-600">{activeShowcase.beforeScore} / 100</span>
                      </div>
                      <div className="w-full h-3 rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className="h-full bg-rose-500 rounded-full transition-all duration-500"
                          style={{ width: `${activeShowcase.beforeNum}%` }}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-mono font-bold">
                        <span className="text-slate-900">DPLS Re-Engineered</span>
                        <span className="text-emerald-600">{activeShowcase.afterScore} / 100</span>
                      </div>
                      <div className="w-full h-3 rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                          style={{ width: `${activeShowcase.afterNum}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-200 text-center">
                    <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                      <span className="text-[10px] font-mono text-slate-500 block">LCP Gain</span>
                      <span className="text-xs font-black text-emerald-600">{activeShowcase.lcpGain}</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                      <span className="text-[10px] font-mono text-slate-500 block">TBT Purge</span>
                      <span className="text-xs font-black text-emerald-600">{activeShowcase.tbtGain}</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                      <span className="text-[10px] font-mono text-slate-500 block">Delivery</span>
                      <span className="text-xs font-black text-slate-900">{activeShowcase.turnaround}</span>
                    </div>
                  </div>
                </div>

                {/* Right Interventions List */}
                <div className="lg:col-span-7 p-6 rounded-2xl bg-white border border-slate-200 flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <span className="text-[11px] font-mono uppercase text-slate-500 font-bold block">
                      Core Engineering Interventions for {activeShowcase.name}
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {activeShowcase.interventions.map((step, i) => (
                        <div
                          key={i}
                          className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5 text-xs text-slate-700"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                          <span className="leading-relaxed font-medium">{step}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200/80 text-xs text-blue-950 flex items-center justify-between gap-3">
                    <span>
                      <strong>Zero-Breakage Standard:</strong> Only flagged when scores fall at or below 50/100.
                    </span>
                    <a
                      href="#audit"
                      className="px-3.5 py-1.5 rounded-lg bg-blue-600 text-white font-bold text-[11px] hover:bg-blue-700 transition flex-shrink-0"
                    >
                      Test Your Site &rarr;
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Four Audit Inspection Pillars Bento Grid */}
            <div className="space-y-6">
              <div className="text-center space-y-2 max-w-2xl mx-auto">
                <span className="text-xs font-mono uppercase tracking-wider text-blue-700 font-bold">
                  Complete Architectural Coverage
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  Four Pillars of the PatternAudit Teardown
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  Every scan inspects live Google PageSpeed telemetry, Googlebot indexing hygiene, and generative AI citation readiness.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="dpls-card dpls-card-interactive p-6 rounded-3xl space-y-3 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                      <Gauge className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900">Dual PSI v5 Telemetry</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Simultaneous Mobile &amp; Desktop scores measuring FCP, LCP, TBT, CLS, Speed Index, and server TTFB.
                    </p>
                  </div>
                  <span className="text-[11px] font-mono font-bold text-blue-700 pt-2.5 border-t border-slate-100 block">
                    Target: Sub-second LCP
                  </span>
                </div>

                <div className="dpls-card dpls-card-interactive p-6 rounded-3xl space-y-3 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                      <Search className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900">Google Crawling Seal</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Automated checks for <code className="text-slate-800 font-mono">/robots.txt</code>, dynamic XML sitemaps, canonical tags, and HTTP crawl health.
                    </p>
                  </div>
                  <span className="text-[11px] font-mono font-bold text-emerald-700 pt-2.5 border-t border-slate-100 block">
                    Zero Crawl Budget Waste
                  </span>
                </div>

                <div className="dpls-card dpls-card-interactive p-6 rounded-3xl space-y-3 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
                      <Bot className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900">AI Reading (AEO)</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Validates Schema.org JSON-LD graphs, <code className="text-slate-800 font-mono">/llms.txt</code> context, and GPTBot / PerplexityBot access.
                    </p>
                  </div>
                  <span className="text-[11px] font-mono font-bold text-indigo-700 pt-2.5 border-t border-slate-100 block">
                    SearchGPT &amp; Perplexity Ready
                  </span>
                </div>

                <div className="dpls-card dpls-card-interactive p-6 rounded-3xl space-y-3 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
                      <Zap className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900">24–48h Rapid Fix</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Surgical code-level remediation across Next.js, WordPress, Django, and Laravel on agreed pages with measured before-and-after benchmarks.
                    </p>
                  </div>
                  <a
                    href="https://devpatternlabs.com/terms-of-service/#guarantee"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-mono font-bold text-amber-700 pt-2.5 border-t border-slate-100 block hover:underline"
                  >
                    Written-Scope Milestone SLA ↗
                  </a>
                </div>
              </div>
            </div>

            {/* 3. Three Transparent Launch Plans ($199 / $599 / $999) */}
            <div className="space-y-6">
              <div className="text-center space-y-2 max-w-2xl mx-auto">
                <span className="text-xs font-mono uppercase tracking-wider text-blue-700 font-bold">
                  Transparent Optimization Pricing
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  Fixed-Scope Engineering Sprints
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  Choose the velocity that matches your product roadmap. No hourly billing, no surprise invoices.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
                {/* Plan 0: Rapid 24-48h */}
                <div className="p-6 sm:p-7 rounded-3xl bg-white border-2 border-amber-300 shadow-md flex flex-col justify-between space-y-5 relative hover:shadow-xl transition">
                  <div className="absolute -top-3 right-6 px-3 py-0.5 rounded-full text-[10px] font-bold bg-amber-400 text-slate-950 flex items-center gap-1 shadow-xs">
                    <Sparkles className="w-3 h-3 fill-slate-950" />
                    <span>Turbo Turnaround</span>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-bold bg-amber-50 text-amber-800 border border-amber-200">
                        Plan 0 • Rapid Sprint
                      </span>
                      <span className="text-xs text-amber-800 font-mono font-bold">24–48 Hours</span>
                    </div>

                    <div>
                      <h4 className="text-lg font-bold text-slate-900">24–48h Rapid Optimization</h4>
                      <p className="text-xs text-slate-600 mt-1">
                        Fastest turnaround to fix Core Web Vitals, seal Google crawling, and configure AI reading setups.
                      </p>
                    </div>

                    <div className="text-3xl font-black text-slate-900">
                      $199{" "}
                      <span className="text-xs text-slate-500 font-normal">
                        / ₹9,999 fixed
                      </span>
                    </div>

                    <ul className="space-y-2.5 text-xs text-slate-700 pt-3 border-t border-slate-100">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        <span>Sub-second LCP &amp; TBT purge (&lt; 35ms)</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        <span>Google Crawling Seal (robots.txt &amp; dynamic sitemap)</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        <span>AI Reading setup (Schema JSON-LD &amp; /llms.txt)</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        <span>Agreed pages only with measured before-and-after report</span>
                      </li>
                    </ul>
                  </div>

                  <a
                    href="#audit"
                    onClick={() => setSelectedPlan("rapid24_48h")}
                    className="w-full py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs text-center transition block shadow-xs"
                  >
                    Scan &amp; Book Speed Fix ($199)
                  </a>
                </div>

                {/* Plan 1: 14-Day Performance Sprint */}
                <div className="p-6 sm:p-7 rounded-3xl bg-white border border-slate-200 shadow-md flex flex-col justify-between space-y-5 hover:shadow-xl transition">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200">
                        Plan 1 • Tactical Sprint
                      </span>
                      <span className="text-xs text-slate-500 font-mono">14 Days Fixed</span>
                    </div>

                    <div>
                      <h4 className="text-lg font-bold text-slate-900">14-Day Performance Sprint</h4>
                      <p className="text-xs text-slate-600 mt-1">
                        Fixed-scope execution to eliminate Core Web Vitals bottlenecks and automate your #1 manual workflow leak.
                      </p>
                    </div>

                    <div className="text-3xl font-black text-slate-900">
                      $599{" "}
                      <span className="text-xs text-slate-500 font-normal">
                        / ₹29,999 one-time
                      </span>
                    </div>

                    <ul className="space-y-2.5 text-xs text-slate-700 pt-3 border-t border-slate-100">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        <span>Eliminate blocking TBT &amp; sub-second LCP</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        <span>Security header &amp; Schema.org AEO hardening</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        <span>Automate #1 workflow leak + Redis read caching</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        <span>Written scope with measured before-and-after benchmarks</span>
                      </li>
                    </ul>
                  </div>

                  <a
                    href="#audit"
                    onClick={() => setSelectedPlan("sprint")}
                    className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs text-center transition block shadow-xs"
                  >
                    Scan &amp; Book Performance Sprint ($599)
                  </a>
                </div>

                {/* Plan 2: Dedicated Retainer */}
                <div className="p-6 sm:p-7 rounded-3xl bg-white border border-slate-200 shadow-md flex flex-col justify-between space-y-5 relative hover:shadow-xl transition">
                  <div className="absolute -top-3 right-6 px-3 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500 text-white flex items-center gap-1 shadow-xs">
                    <Star className="w-3 h-3 fill-white" />
                    <span>Recommended for Scale</span>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        Plan 2 • Dedicated Partner
                      </span>
                      <span className="text-xs text-emerald-700 font-mono font-bold">Monthly Retainer</span>
                    </div>

                    <div>
                      <h4 className="text-lg font-bold text-slate-900">Dedicated Tech Partner</h4>
                      <p className="text-xs text-slate-600 mt-1">
                        End-to-end Next.js 15 + DB re-architecture, autonomous ops fabric, and weekly engineering sprints.
                      </p>
                    </div>

                    <div className="text-3xl font-black text-slate-900">
                      $999{" "}
                      <span className="text-xs text-slate-500 font-normal">
                        / month (or ₹49,999/mo)
                      </span>
                    </div>

                    <ul className="space-y-2.5 text-xs text-slate-700 pt-3 border-t border-slate-100">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        <span>Full Next.js 15 App Router + React 19 modernization</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        <span>Custom Drizzle DB Schemas + Upstash Redis edge sync</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        <span>Automate all detected manual workflow bottlenecks</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        <span>Weekly conversion &amp; feature sprints + CI telemetry</span>
                      </li>
                    </ul>
                  </div>

                  <a
                    href="#audit"
                    onClick={() => setSelectedPlan("retainer")}
                    className="w-full py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs text-center transition block shadow-xs"
                  >
                    Scan &amp; Request Care Plan ($999/mo)
                  </a>
                </div>
              </div>
              <p className="text-center text-xs text-slate-500">
                Fixed written scope &amp; measured before-and-after benchmarks (90+ PageSpeed target applies only under qualifying conditions in our{" "}
                <a href="https://devpatternlabs.com/terms-of-service/#guarantee" target="_blank" rel="noopener noreferrer" className="text-blue-700 underline font-semibold">
                  Guarantee Terms
                </a>
                ). Looking for Next.js ($555) or Commerce ($333) builds?{" "}
                <a href="https://devpatternlabs.com/pricing/" target="_blank" rel="noopener noreferrer" className="text-blue-700 underline font-semibold">
                  See full pricing &rarr;
                </a>
              </p>
            </div>

            {/* 4. Bottom Free Report Lead Banner */}
            <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-blue-700 via-sky-600 to-cyan-600 text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl text-center md:text-left">
                <span className="text-xs font-mono uppercase tracking-wider text-sky-200 font-bold block">
                  Free Architecture Teardown
                </span>
                <h3 className="text-2xl sm:text-3xl font-black">
                  Want Your Platform Audited Right Now?
                </h3>
                <p className="text-xs sm:text-sm text-sky-100 leading-relaxed">
                  Paste your domain URL into the dual scanner above. We analyze both Mobile and Desktop Google PageSpeed metrics, crawl health, and AI readability in seconds.
                </p>
              </div>
              <a
                href="#audit"
                className="px-8 py-4 rounded-2xl bg-white text-slate-900 font-bold text-sm hover:bg-slate-100 transition shadow-lg flex-shrink-0 cursor-pointer"
              >
                Scan Your Website Free &rarr;
              </a>
            </div>
          </div>
        )}

        {/* ==============================================================
            EXACT GOOGLE PAGESPEED INSIGHTS RESULTS & DPLS <=50 POPUP
            ============================================================== */}
        {auditResult && !isScanning && (
          <div className="mt-14 space-y-10">
            <AuditSourceBanner audit={auditResult} />

            {/* Google PageSpeed Insights Visual Teardown & Conditional DPLS <=50 Popup */}
            <PageSpeedResultsView
              audit={auditResult}
              selectedPlan={selectedPlan}
              onSelectPlan={setSelectedPlan}
            />

            {/* DPLS Deep Architecture Diagnostics (Fingerprint, Crawl, AEO & Playbook) */}
            <AuditDiagnosticsPanel audit={auditResult} />

            {/* Critical Bottlenecks & Architecture Stack Comparison */}
            <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6 print-avoid-break">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-blue-700 text-xs font-mono font-bold">
                  <Layers className="w-3.5 h-3.5 text-blue-600" />
                  <span>SYSTEM LAYER COMPARISON</span>
                </div>
                <h3 className="text-xl font-bold text-slate-900">
                  Current Stack vs. DPLS Recommended Architecture
                </h3>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 font-mono">
                      <th className="py-3 px-4 font-bold">System Layer</th>
                      <th className="py-3 px-4 font-bold">Current Detected Pattern</th>
                      <th className="py-3 px-4 font-bold text-emerald-700">DPLS Re-Engineered Architecture</th>
                      <th className="py-3 px-4 font-bold">Primary Benefit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {auditResult.architectureComparison.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/60 transition">
                        <td className="py-3.5 px-4 font-semibold text-slate-900 font-mono">
                          {row.layer}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">{row.currentStack}</td>
                        <td className="py-3.5 px-4 font-semibold text-emerald-700">
                          {row.dplsEngineered}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">{row.benefit}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ==============================================================
                7. CONDITIONAL BOTTOM ACTION GATE (STRICT <= 50 RULE)
                ============================================================== */}
            {hasUnder50Score ? (
              <div
                id="unlock-blueprint"
                className="p-6 sm:p-10 rounded-3xl bg-white border-2 border-emerald-400 shadow-xl relative space-y-8"
              >
                <div className="max-w-3xl mx-auto text-center space-y-3 no-print">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-mono font-bold border border-emerald-200">
                    <Rocket className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Next Step: Select Your Optimization Strategy</span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                    Send Report to Your Email &amp; Unlock Fix Plan
                  </h3>
                  <p className="text-slate-600 text-sm max-w-xl mx-auto">
                    Select your preferred path below and leave your email to receive this complete comparative audit report, pricing breakdown, and step-by-step roadmap.
                  </p>
                </div>

                {/* 3-PLAN MARKETING CARDS */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 max-w-6xl mx-auto items-stretch no-print">
                  {/* Plan 0: 24-48h Rapid Optimization Sprint */}
                  <div
                    onClick={() => setSelectedPlan("rapid24_48h")}
                    className={`cursor-pointer p-6 rounded-3xl border-2 transition relative flex flex-col justify-between ${
                      selectedPlan === "rapid24_48h"
                        ? "bg-white border-amber-400 shadow-xl ring-2 ring-amber-300"
                        : "bg-slate-50 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="absolute -top-3 right-5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-400 text-slate-950 flex items-center gap-1 shadow-xs">
                      <Sparkles className="w-3 h-3 fill-slate-950" />
                      <span>Turbo Turnaround</span>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-bold bg-amber-50 text-amber-800 border border-amber-200">
                          Plan 0 • Rapid Sprint
                        </span>
                        <span className="text-xs text-amber-800 font-mono font-bold">24–48 Hours</span>
                      </div>

                      <div>
                        <h4 className="text-lg font-bold text-slate-900">24–48h Rapid Optimization</h4>
                        <p className="text-xs text-slate-600 mt-1">
                          Fastest turnaround to crush Core Web Vitals, seal Google crawling, and configure AI reading setups.
                        </p>
                      </div>

                      <div className="text-2xl font-black text-slate-900">
                        $199{" "}
                        <span className="text-xs text-slate-500 font-normal">
                          / ₹9,999 fixed
                        </span>
                      </div>

                      <ul className="space-y-2 text-xs text-slate-700 pt-2 border-t border-slate-200">
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                          <span>Sub-second LCP &amp; TBT purge (&lt; 35ms)</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                          <span>Google Crawling Seal (robots.txt &amp; sitemap)</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                          <span>AI Reading setup (Schema JSON-LD &amp; /llms.txt)</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                          <span>Agreed pages only &amp; measured before/after benchmark</span>
                        </li>
                      </ul>
                    </div>

                    <div className="pt-5 mt-4 border-t border-slate-200">
                      <span
                        className={`text-xs font-semibold flex items-center gap-1.5 ${
                          selectedPlan === "rapid24_48h" ? "text-amber-800 font-bold" : "text-slate-600"
                        }`}
                      >
                        <input
                          type="radio"
                          name="plan"
                          checked={selectedPlan === "rapid24_48h"}
                          onChange={() => setSelectedPlan("rapid24_48h")}
                          className="accent-amber-500"
                        />
                        <span>Select 24–48h Rapid ($199)</span>
                      </span>
                    </div>
                  </div>

                  {/* Plan 1: Simple Tactical Approach */}
                  <div
                    onClick={() => setSelectedPlan("sprint")}
                    className={`cursor-pointer p-6 rounded-3xl border-2 transition relative flex flex-col justify-between ${
                      selectedPlan === "sprint"
                        ? "bg-white border-blue-500 shadow-xl ring-2 ring-blue-300"
                        : "bg-slate-50 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200">
                          Plan 1 • Tactical Sprint
                        </span>
                        <span className="text-xs text-slate-500 font-mono">14 Days Fixed</span>
                      </div>

                      <div>
                        <h4 className="text-lg font-bold text-slate-900">14-Day Performance Sprint</h4>
                        <p className="text-xs text-slate-600 mt-1">
                          Fast, fixed-scope execution to crush Core Web Vitals bottlenecks and plug your biggest manual workflow leak.
                        </p>
                      </div>

                      <div className="text-2xl font-black text-slate-900">
                        $599{" "}
                        <span className="text-xs text-slate-500 font-normal">
                          / ₹29,999 one-time
                        </span>
                      </div>

                      <ul className="space-y-2 text-xs text-slate-700 pt-2 border-t border-slate-200">
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                          <span>Eliminate blocking TBT (&lt; 35ms) &amp; sub-second LCP</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                          <span>Security header &amp; Schema.org AEO hardening</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                          <span>Automate #1 workflow leak + Redis read caching</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                          <span>Written scope with measured before/after benchmark</span>
                        </li>
                      </ul>
                    </div>

                    <div className="pt-5 mt-4 border-t border-slate-200">
                      <span
                        className={`text-xs font-semibold flex items-center gap-1.5 ${
                          selectedPlan === "sprint" ? "text-blue-700 font-bold" : "text-slate-600"
                        }`}
                      >
                        <input
                          type="radio"
                          name="plan"
                          checked={selectedPlan === "sprint"}
                          onChange={() => setSelectedPlan("sprint")}
                          className="accent-blue-600"
                        />
                        <span>Select Plan 1 ($599 Sprint)</span>
                      </span>
                    </div>
                  </div>

                  {/* Plan 2: Detailed Strategic Approach */}
                  <div
                    onClick={() => setSelectedPlan("retainer")}
                    className={`cursor-pointer p-6 rounded-3xl border-2 transition relative flex flex-col justify-between ${
                      selectedPlan === "retainer"
                        ? "bg-white border-emerald-500 shadow-xl ring-2 ring-emerald-300"
                        : "bg-slate-50 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="absolute -top-3 right-5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500 text-white flex items-center gap-1 shadow-xs">
                      <Star className="w-3 h-3 fill-white" />
                      <span>Recommended for Scale</span>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                          Plan 2 • Dedicated Retainer
                        </span>
                        <span className="text-xs text-emerald-700 font-mono font-bold">Monthly Retainer</span>
                      </div>

                      <div>
                        <h4 className="text-lg font-bold text-slate-900">
                          Dedicated Tech Partner
                        </h4>
                        <p className="text-xs text-slate-600 mt-1">
                          End-to-end Next.js 15 + database re-architecture, autonomous ops fabric, and weekly engineering sprints.
                        </p>
                      </div>

                      <div className="text-2xl font-black text-slate-900">
                        $999{" "}
                        <span className="text-xs text-slate-500 font-normal">
                          / mo (or ₹49,999/mo)
                        </span>
                      </div>

                      <ul className="space-y-2 text-xs text-slate-700 pt-2 border-t border-slate-200">
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                          <span>Full Next.js 15 App Router + React 19 RSC modernization</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                          <span>Custom Drizzle DB Schemas + Upstash Redis edge sync</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                          <span>
                            Automate all {auditResult.workflowAudit?.recommendedAutomations.length || 3}{" "}
                            detected manual workflows
                          </span>
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                          <span>Weekly conversion &amp; feature sprints + CI telemetry</span>
                        </li>
                      </ul>
                    </div>

                    <div className="pt-5 mt-4 border-t border-slate-200">
                      <span
                        className={`text-xs font-semibold flex items-center gap-1.5 ${
                          selectedPlan === "retainer" ? "text-emerald-700 font-bold" : "text-slate-600"
                        }`}
                      >
                        <input
                          type="radio"
                          name="plan"
                          checked={selectedPlan === "retainer"}
                          onChange={() => setSelectedPlan("retainer")}
                          className="accent-emerald-600"
                        />
                        <span>Select Plan 2 ($999/mo Partner)</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* LEAD CAPTURE GATE */}
                {!leadUnlocked ? (
                  <div className="max-w-2xl mx-auto space-y-4 pt-2 no-print">
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs shadow-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-slate-600 font-medium">Selected Optimization Plan:</span>
                        <span className="font-bold text-slate-900">
                          {selectedPlan === "rapid24_48h"
                            ? "Plan 0 • 24–48h Rapid Sprint"
                            : selectedPlan === "sprint"
                            ? "Plan 1 • 14-Day Performance Sprint"
                            : "Plan 2 • Dedicated Engineering Retainer"}
                        </span>
                      </div>
                      <div className="font-mono font-bold text-emerald-700">
                        {selectedPlan === "rapid24_48h"
                          ? "$199 fixed (₹9,999) · 24–48h Handover"
                          : selectedPlan === "sprint"
                          ? "$599 fixed (₹29,999) · 14-Day Sprint"
                          : "$999/mo (₹49,999/mo) · Dedicated Partner"}
                      </div>
                    </div>

                    <form onSubmit={handleLeadSubmit} className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          placeholder="Your Full Name *"
                          value={leadForm.name}
                          onChange={(e) => setLeadForm({ ...leadForm, name: e.target.value })}
                          required
                          className="w-full px-4 py-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 placeholder-slate-400 text-xs focus:outline-none focus:border-blue-600 focus:bg-white transition"
                        />
                        <input
                          type="email"
                          placeholder="Work Email (Where we send report) *"
                          value={leadForm.email}
                          onChange={(e) => setLeadForm({ ...leadForm, email: e.target.value })}
                          required
                          className="w-full px-4 py-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 placeholder-slate-400 text-xs focus:outline-none focus:border-blue-600 focus:bg-white transition"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="tel"
                          placeholder="WhatsApp / Phone (Optional - for rapid kickoff)"
                          value={leadForm.phone}
                          onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })}
                          className="w-full px-4 py-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 placeholder-slate-400 text-xs focus:outline-none focus:border-blue-600 focus:bg-white transition"
                        />
                        <input
                          type="text"
                          placeholder="Company / Website Name (Optional)"
                          value={leadForm.company}
                          onChange={(e) => setLeadForm({ ...leadForm, company: e.target.value })}
                          className="w-full px-4 py-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 placeholder-slate-400 text-xs focus:outline-none focus:border-blue-600 focus:bg-white transition"
                        />
                      </div>

                      {captureError && (
                        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 flex-shrink-0 text-rose-600" />
                          <span className="font-medium">{captureError}</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={isCapturing}
                        className="w-full py-4 rounded-xl btn-dpls-primary font-bold text-sm transition flex items-center justify-center gap-2 cursor-pointer mt-2"
                      >
                        {isCapturing ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin text-white" />
                            <span>Dispatching Email &amp; Unlocking Blueprint...</span>
                          </>
                        ) : (
                          <>
                            <Unlock className="w-4 h-4 text-white" />
                            <span>Send Free Comparative Report &amp; Pricing Breakdown to My Email</span>
                          </>
                        )}
                      </button>

                      <div className="flex items-center justify-center gap-4 text-[11px] text-slate-500 font-mono text-center pt-1 font-medium">
                        <span>✓ Instant PDF &amp; Email Delivery</span>
                        <span>✓ Zero Spam Guarantee</span>
                        <span>✓ 24–48h Handover</span>
                      </div>
                    </form>
                  </div>
                ) : (
                  <div className="max-w-3xl mx-auto p-8 rounded-3xl bg-emerald-50 border border-emerald-200 text-center space-y-4 no-print shadow-xs">
                    <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto border border-emerald-200">
                      <MailCheck className="w-6 h-6" />
                    </div>
                    <h4 className="text-xl font-bold text-slate-900">
                      Complete Blueprint Unlocked for {leadForm.email}
                    </h4>
                    <p className="text-xs text-slate-700 max-w-xl mx-auto leading-relaxed">
                      {captureFeedback?.message}
                    </p>

                    <div className="pt-3 flex flex-wrap items-center justify-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleDownloadPdf}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 font-bold text-xs hover:bg-slate-50 transition cursor-pointer shadow-xs"
                      >
                        <Download className="w-4 h-4 text-slate-700" />
                        <span>Download Executive PDF</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleCopyShareLink}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-200 transition cursor-pointer"
                      >
                        <Share2 className="w-4 h-4" />
                        <span>{copiedLink ? "Report URL Copied!" : "Copy Share Link"}</span>
                      </button>

                      <Link
                        href={`/report/${auditResult.id}${
                          auditResult.shareToken
                            ? `?s=${encodeURIComponent(auditResult.shareToken)}&plan=${selectedPlan}`
                            : `?plan=${selectedPlan}`
                        }`}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 font-bold text-xs hover:bg-sky-100 transition"
                      >
                        <ExternalLink className="w-4 h-4 text-sky-600" />
                        <span>Open Dedicated Report</span>
                      </Link>

                      <a
                        href={CALENDLY_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 transition shadow-xs"
                      >
                        <Calendar className="w-4 h-4" />
                        <span>Book 30-Min Architecture Call</span>
                      </a>
                    </div>
                  </div>
                )}

                {leadUnlocked && (
                  <div className="pt-6 border-t border-slate-200">
                    <UnlockedArchitectureBlueprint
                      audit={auditResult}
                      selectedPlan={selectedPlan}
                      onSelectPlan={setSelectedPlan}
                    />
                  </div>
                )}
              </div>
            ) : (
              /* BOTH MOBILE & DESKTOP > 50 -> CALM REPORT EXPORT BAR (NO OPTIMIZATION PITCH) */
              <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-5 no-print">
                <div className="space-y-1 text-center md:text-left">
                  <div className="inline-flex items-center gap-2 text-emerald-700 text-xs font-mono font-bold">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>HEALTHY PERFORMANCE BASELINE (&gt;50 ON BOTH MOBILE &amp; DESKTOP)</span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">
                    Export or Share Your Technical Audit Summary
                  </h3>
                  <p className="text-xs text-slate-600">
                    Download this teardown as a formatted PDF or copy the permanent report link for your engineering team.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2.5 flex-shrink-0">
                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 font-bold text-xs hover:bg-slate-50 transition cursor-pointer shadow-xs"
                  >
                    <Download className="w-4 h-4 text-slate-700" />
                    <span>Download PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyShareLink}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-200 transition cursor-pointer"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>{copiedLink ? "Link Copied!" : "Copy Share Link"}</span>
                  </button>
                  <Link
                    href={`/report/${auditResult.id}${
                      auditResult.shareToken
                        ? `?s=${encodeURIComponent(auditResult.shareToken)}`
                        : ""
                    }`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl btn-dpls-primary font-bold text-xs transition"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Open Dedicated Report</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

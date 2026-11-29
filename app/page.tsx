"use client";

import React, { useState } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bot,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Cpu,
  Database,
  Download,
  ExternalLink,
  FileSearch,
  Gauge,
  Globe,
  Layers,
  Lock,
  MailCheck,
  Monitor,
  RefreshCw,
  Rocket,
  Search,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Unlock,
  Workflow,
  Zap,
} from "lucide-react";
import {
  AuditDiagnosticsPanel,
  AuditSourceBanner,
  UnlockedArchitectureBlueprint,
} from "@/components/BlueprintReportSections";
import ScoreDial from "@/components/ScoreDial";
import { BRAND_NAME, CALENDLY_URL, WHATSAPP_URL } from "@/lib/site";
import { WORKFLOW_LEAK_OPTIONS } from "@/lib/workflow-options";
import type { ComparativeAuditResult, SelectedPlanType } from "@/types/audit";

export default function HomePage() {
  const [url, setUrl] = useState("");
  const [strategy, setStrategy] = useState<"desktop" | "mobile">("mobile");
  const [stack, setStack] = useState("Next.js (App Router / Pages Router)");
  const [database, setDatabase] = useState("PostgreSQL / Supabase / Neon");
  const [painPoint, setPainPoint] = useState("performance");
  const [manualLeaks, setManualLeaks] = useState<string[]>(["lead-routing", "slow-queries"]);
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

  return (
    <div className="pt-24 pb-20 relative min-h-screen bg-[#f8fafc]">
      {/* Light Clean Background with Subtle Dot Matrix & Radiant Blue Gradient Auras */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden no-print">
        <div className="absolute inset-0 bg-dot-matrix-light opacity-70" />
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-gradient-to-b from-sky-200/40 via-blue-100/30 to-transparent blur-[140px]" />
        <div className="absolute top-44 -left-40 w-[500px] h-[500px] rounded-full bg-blue-100/40 blur-[140px]" />
        <div className="absolute top-60 -right-40 w-[500px] h-[500px] rounded-full bg-emerald-100/40 blur-[140px]" />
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
              URL: {auditResult.url} · Strategy: {auditResult.strategy.toUpperCase()} · Scanned:{" "}
              {new Date(auditResult.scannedAt).toLocaleString()} · Audit ID: {auditResult.id}
            </p>
          </div>
        )}

        {/* ==============================================================
            HERO VALUE PROPOSITION
            ============================================================== */}
        <section className="text-center space-y-5 max-w-4xl mx-auto pt-4 sm:pt-8 no-print">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 text-blue-700 text-xs font-mono font-semibold border border-blue-200/80 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Dev Pattern Labs • Live Performance &amp; AI Audit Engine</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 leading-[1.15]">
            Audit &amp; Optimize Any Platform to{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-600">
              90+ Core Web Vitals
            </span>
          </h1>

          <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto font-normal">
            Deterministic Google PageSpeed Insights v5 analysis, Google Crawling compliance, and AI Reading setups (SearchGPT &amp; Perplexity). Rapid 24–48 hour turnaround across Next.js, WordPress, Django &amp; Laravel.
          </p>

          {/* 4 Value Checks */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto text-left text-xs sm:text-sm text-slate-700 pt-2">
            <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
              <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span className="font-medium">Google PageSpeed v5 Live Telemetry (FCP, LCP, TBT, CLS)</span>
            </div>
            <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
              <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span className="font-medium">Google Crawling Seal (robots.txt, sitemap.xml, canonicals)</span>
            </div>
            <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
              <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span className="font-medium">AI Reading &amp; AEO Setup (Schema JSON-LD &amp; /llms.txt)</span>
            </div>
            <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
              <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span className="font-medium">24–48h Rapid Turnaround: Next.js, Django, WordPress &amp; Laravel</span>
            </div>
          </div>
        </section>

        {/* ==============================================================
            INTERACTIVE SCANNER FORM (WHITE CARD)
            ============================================================== */}
        <section id="audit" className="mt-10 max-w-3xl mx-auto no-print">
          <form
            onSubmit={handleStartScan}
            className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-xl shadow-slate-200/50 space-y-6"
          >
            {/* Strategy (Desktop vs Mobile) selector */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-xs font-mono text-slate-500 uppercase tracking-wider font-semibold">
                Device Form Factor
              </span>
              <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setStrategy("mobile")}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition font-medium ${
                    strategy === "mobile"
                      ? "bg-white text-slate-900 font-bold shadow-xs border border-slate-200/90"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5 text-blue-600" />
                  <span>Mobile (Standard 4G)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStrategy("desktop")}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition font-medium ${
                    strategy === "desktop"
                      ? "bg-white text-slate-900 font-bold shadow-xs border border-slate-200/90"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5 text-blue-600" />
                  <span>Desktop</span>
                </button>
              </div>
            </div>

            {/* URL Input & Run Button */}
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="https://example.com"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    disabled={isScanning}
                    className="w-full pl-10 pr-4 py-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-100 transition"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={isScanning || !url.trim()}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-sky-600 to-cyan-600 text-white font-bold text-sm hover:shadow-lg hover:shadow-blue-500/25 disabled:opacity-50 transition flex-shrink-0 cursor-pointer"
                >
                  {isScanning ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-white" />
                      <span>Analyzing...</span>
                    </>
                  ) : (
                    <>
                      <span>Run Comparative Teardown</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>

              {/* 1-Click Quick Test Benchmarks */}
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <span className="text-slate-500 font-medium">Quick Test:</span>
                {quickTests.map((t) => (
                  <button
                    key={t.label}
                    type="button"
                    onClick={() => {
                      setUrl(t.url);
                      setStack(t.stack);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-mono text-[11px] border border-slate-200 transition"
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Stack / Database / Pain selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100 text-xs">
              <div>
                <label className="block mb-1.5 font-mono text-[11px] text-slate-600 font-medium">
                  Frontend Technology
                </label>
                <select
                  value={stack}
                  onChange={(e) => setStack(e.target.value)}
                  disabled={isScanning}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white text-xs font-medium"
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
                <label className="block mb-1.5 font-mono text-[11px] text-slate-600 font-medium">
                  Database / Storage Layer
                </label>
                <select
                  value={database}
                  onChange={(e) => setDatabase(e.target.value)}
                  disabled={isScanning}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white text-xs font-medium"
                >
                  <option value="PostgreSQL / Supabase / Neon">PostgreSQL / Supabase / Neon</option>
                  <option value="MySQL / PlanetScale">MySQL / PlanetScale</option>
                  <option value="MongoDB / Atlas">MongoDB / Atlas</option>
                  <option value="Airtable / Google Sheets / None">Airtable / Google Sheets / None</option>
                </select>
              </div>
              <div>
                <label className="block mb-1.5 font-mono text-[11px] text-slate-600 font-medium">
                  Primary Choke-Point
                </label>
                <select
                  value={painPoint}
                  onChange={(e) => setPainPoint(e.target.value)}
                  disabled={isScanning}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white text-xs font-medium"
                >
                  <option value="performance">Slow Speeds &amp; Core Web Vitals</option>
                  <option value="conversion">Low Conversion / High Bounce Rate</option>
                  <option value="automation">Manual Operations &amp; Workflow Leaks</option>
                  <option value="scaling">Database Latency &amp; Scaling Limits</option>
                </select>
              </div>
            </div>

            {/* Workflow Automation Leak Multi-Select */}
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-600 font-medium">
                <span>SELECT MANUAL WORKFLOW LEAKS TO QUANTIFY (OPTIONAL)</span>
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
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-medium border transition text-left flex items-center gap-1.5 ${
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
          </form>

          {error && (
            <div className="mt-4 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2.5 shadow-sm">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 text-rose-600" />
              <span className="font-medium">{error}</span>
            </div>
          )}
        </section>

        {/* ==============================================================
            SCANNING PROGRESS TICKER
            ============================================================== */}
        {isScanning && (
          <div className="mt-10 max-w-xl mx-auto p-8 rounded-3xl bg-white border border-slate-200 shadow-xl text-center space-y-4 no-print">
            <div className="flex items-center justify-center gap-2.5 text-blue-700 font-mono text-xs font-semibold">
              <RefreshCw className="w-4 h-4 animate-spin text-blue-600" />
              <span>DIAGNOSING PLATFORM ARCHITECTURE &amp; METRICS ({strategy.toUpperCase()})</span>
            </div>
            <p className="text-slate-900 text-sm font-semibold">{scanSteps[scanStep]}</p>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-200">
              <div
                className="bg-gradient-to-r from-blue-600 via-sky-500 to-emerald-500 h-full transition-all duration-700 ease-out"
                style={{ width: `${((scanStep + 1) / scanSteps.length) * 100}%` }}
              />
            </div>
            <p className="text-slate-500 text-xs font-mono">
              Step {scanStep + 1} of {scanSteps.length}
            </p>
          </div>
        )}

        {/* ==============================================================
            RICH PRE-SCAN SHOWCASE (WHEN NO AUDIT IS LOADED)
            Ensures the page never feels incomplete or empty on first visit
            ============================================================== */}
        {!auditResult && !isScanning && (
          <div className="mt-16 space-y-16 no-print">
            {/* 1. Four Audit Inspection Pillars Bento Grid */}
            <div className="space-y-6">
              <div className="text-center space-y-2 max-w-2xl mx-auto">
                <span className="text-xs font-mono uppercase tracking-wider text-blue-700 font-bold">
                  Rigorous Technical Architecture
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  Four Pillars of the Dev Pattern Labs Teardown
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  We don&apos;t just check superficial HTML tags. We execute deep laboratory simulations under real Googlebot and mobile throttled environments.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3 flex flex-col justify-between hover:border-slate-300 transition">
                  <div className="space-y-3">
                    <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                      <Gauge className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900">Google PSI v5 Telemetry</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Exact lab telemetry measuring First Contentful Paint (FCP), Largest Contentful Paint (LCP), Total Blocking Time (TBT), and Cumulative Layout Shift (CLS).
                    </p>
                  </div>
                  <span className="text-[11px] font-mono font-bold text-blue-700 pt-2 border-t border-slate-100 block">
                    Target: Sub-second LCP
                  </span>
                </div>

                <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3 flex flex-col justify-between hover:border-slate-300 transition">
                  <div className="space-y-3">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                      <Search className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900">Google Crawling Seal</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Deep inspection of <code className="text-slate-800 font-mono">/robots.txt</code>, dynamic XML sitemaps, canonical URL integrity, and HTTP header crawl directives.
                    </p>
                  </div>
                  <span className="text-[11px] font-mono font-bold text-emerald-700 pt-2 border-t border-slate-100 block">
                    Zero Crawl Budget Waste
                  </span>
                </div>

                <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3 flex flex-col justify-between hover:border-slate-300 transition">
                  <div className="space-y-3">
                    <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
                      <Bot className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900">AI Reading Setups (AEO)</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Validation of Schema.org JSON-LD entity graphs, <code className="text-slate-800 font-mono">/llms.txt</code> context files, and GPTBot/Perplexity crawling permissions.
                    </p>
                  </div>
                  <span className="text-[11px] font-mono font-bold text-indigo-700 pt-2 border-t border-slate-100 block">
                    SearchGPT &amp; Perplexity Ready
                  </span>
                </div>

                <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3 flex flex-col justify-between hover:border-slate-300 transition">
                  <div className="space-y-3">
                    <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
                      <Zap className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900">24–48h Rapid Execution</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Zero-breakage code-level optimization across Next.js, WordPress, Django, Laravel, and custom PHP platforms. Full 90+ score delivery in 24–48 hours.
                    </p>
                  </div>
                  <span className="text-[11px] font-mono font-bold text-amber-700 pt-2 border-t border-slate-100 block">
                    Guaranteed 90+ Core Web Vitals
                  </span>
                </div>
              </div>
            </div>

            {/* 2. Technology Optimization Breakdown Matrix ("How Much We Optimize Based on Your Technology") */}
            <div className="p-6 sm:p-10 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="space-y-1">
                  <span className="text-xs font-mono text-blue-700 uppercase font-bold">
                    Stack Optimization Playbook
                  </span>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                    How Much We Optimize Based on Your Technology
                  </h3>
                  <p className="text-xs text-slate-600">
                    Every web framework has unique bottlenecks. Here is how Dev Pattern Labs re-engineers each platform to 90+.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-emerald-600" />
                    <span>24–48 Hours Turnaround</span>
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 font-mono">
                      <th className="py-3 px-4 font-bold">Platform / Framework</th>
                      <th className="py-3 px-4 font-bold">Typical Unoptimized Mobile Score</th>
                      <th className="py-3 px-4 font-bold text-emerald-700">DPLS Guaranteed Score</th>
                      <th className="py-3 px-4 font-bold">Key Engineering Interventions</th>
                      <th className="py-3 px-4 font-bold">Turnaround</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    <tr className="hover:bg-slate-50/60 transition">
                      <td className="py-3.5 px-4 font-bold text-slate-900 font-mono">Next.js (App Router / RSC)</td>
                      <td className="py-3.5 px-4 font-mono font-semibold text-rose-600">38 – 52 / 100</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-emerald-600">94 – 98 / 100</td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">Turbopack chunk splitting, React Server Components streaming, Edge ISR, next/image WebP pipeline.</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">24 Hours</td>
                    </tr>
                    <tr className="hover:bg-slate-50/60 transition">
                      <td className="py-3.5 px-4 font-bold text-slate-900 font-mono">WordPress / WooCommerce</td>
                      <td className="py-3.5 px-4 font-mono font-semibold text-rose-600">28 – 46 / 100</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-emerald-600">90 – 95 / 100</td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">Redis object caching, SQL query defragmentation, critical CSS inlining, zero plugin breakage guarantee.</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">24–48 Hours</td>
                    </tr>
                    <tr className="hover:bg-slate-50/60 transition">
                      <td className="py-3.5 px-4 font-bold text-slate-900 font-mono">Python / Django Web App</td>
                      <td className="py-3.5 px-4 font-mono font-semibold text-rose-600">41 – 55 / 100</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-emerald-600">92 – 96 / 100</td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">Uvicorn/Gunicorn async worker tuning, Postgres connection pooling, WhiteNoise CDN caching, template purge.</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">24–48 Hours</td>
                    </tr>
                    <tr className="hover:bg-slate-50/60 transition">
                      <td className="py-3.5 px-4 font-bold text-slate-900 font-mono">Laravel (PHP)</td>
                      <td className="py-3.5 px-4 font-mono font-semibold text-rose-600">35 – 50 / 100</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-emerald-600">91 – 95 / 100</td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">Octane Swoole concurrency, Route &amp; Config caching, Eloquent N+1 eager loading, asset preloading.</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">24–48 Hours</td>
                    </tr>
                    <tr className="hover:bg-slate-50/60 transition">
                      <td className="py-3.5 px-4 font-bold text-slate-900 font-mono">React SPA (Vite / CRA)</td>
                      <td className="py-3.5 px-4 font-mono font-semibold text-rose-600">30 – 48 / 100</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-emerald-600">90 – 94 / 100</td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">Route-level dynamic code splitting, tree shaking, Brotli compression, defer render-blocking scripts.</td>
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">24 Hours</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Engineering Standard Callout */}
              <div className="p-4 rounded-2xl bg-blue-50/80 border border-blue-200 text-xs text-blue-900 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <strong className="text-blue-950 font-bold block mb-0.5">
                    Dev Pattern Labs Realistic Audit Standard:
                  </strong>
                  <span>
                    Many tools blindly show 99% scores without real mobile network throttling. We run authentic Google PageSpeed v5 simulations under standard 4G mobile conditions where unoptimized platforms realistically score below 50%. We then provide verifiable code fixes to elevate you into 90+.
                  </span>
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

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Plan 0: Rapid 24-48h */}
                <div className="p-6 rounded-3xl bg-white border-2 border-amber-300 shadow-md flex flex-col justify-between space-y-5 relative">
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
                        Fastest turnaround to crush Core Web Vitals, seal Google crawling, and configure AI reading setups.
                      </p>
                    </div>

                    <div className="text-2xl font-black text-slate-900">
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
                        <span>Live Google PageSpeed 90+ verified handover</span>
                      </li>
                    </ul>
                  </div>

                  <a
                    href="#audit"
                    className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs text-center transition block shadow-xs"
                  >
                    Scan &amp; Book Rapid Sprint ($199)
                  </a>
                </div>

                {/* Plan 1: 14-Day Performance Sprint */}
                <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-md flex flex-col justify-between space-y-5">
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
                        Fixed-scope execution to crush Core Web Vitals bottlenecks and automate your #1 manual workflow leak.
                      </p>
                    </div>

                    <div className="text-2xl font-black text-slate-900">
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
                        <span>Verified Google PageSpeed 90+ before handover</span>
                      </li>
                    </ul>
                  </div>

                  <a
                    href="#audit"
                    className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs text-center transition block shadow-xs"
                  >
                    Scan &amp; Book 14-Day Sprint ($599)
                  </a>
                </div>

                {/* Plan 2: Dedicated Retainer */}
                <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-md flex flex-col justify-between space-y-5 relative">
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

                    <div className="text-2xl font-black text-slate-900">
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
                    className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs text-center transition block shadow-xs"
                  >
                    Scan &amp; Retain Tech Partner ($999/mo)
                  </a>
                </div>
              </div>
            </div>

            {/* 4. Bottom Free Report Lead Banner */}
            <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-blue-700 via-sky-600 to-cyan-600 text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl text-center md:text-left">
                <span className="text-xs font-mono uppercase tracking-wider text-sky-200 font-bold block">
                  Free Architecture Teardown
                </span>
                <h3 className="text-2xl sm:text-3xl font-black">
                  Want Your Platform Audited Right Now?
                </h3>
                <p className="text-xs sm:text-sm text-sky-100 leading-relaxed">
                  Enter your domain URL in the scanner above. We will analyze your Google PageSpeed metrics, crawl health, AI readability, and deliver a personalized comparative PDF report.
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
            COMPARATIVE AUDIT DASHBOARD RESULTS (WHEN AUDIT IS LOADED)
            ============================================================== */}
        {auditResult && !isScanning && (
          <div className="mt-14 space-y-10">
            <AuditSourceBanner audit={auditResult} />

            {/* 1. LIGHTHOUSE 4-CATEGORY SCORES */}
            <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-5 print-avoid-break">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Gauge className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-bold text-slate-900">
                    {auditResult.auditSource === "google-psi"
                      ? "Google Lighthouse Verified Scores"
                      : "Lighthouse & Core Web Vitals Inspection"}
                  </span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                    {auditResult.strategy.toUpperCase()}
                  </span>
                </div>
                <span className="text-xs text-slate-500">
                  Target: <strong className="text-slate-800">{auditResult.domain}</strong>
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-1">
                  <span
                    className={`text-3xl font-black ${
                      auditResult.categories.performance >= 90
                        ? "text-emerald-600"
                        : auditResult.categories.performance >= 80
                        ? "text-amber-600"
                        : "text-rose-600"
                    }`}
                  >
                    {auditResult.categories.performance}
                  </span>
                  <span className="block text-xs font-semibold text-slate-700">Performance</span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-1">
                  <span
                    className={`text-3xl font-black ${
                      auditResult.categories.accessibility >= 90
                        ? "text-emerald-600"
                        : "text-amber-600"
                    }`}
                  >
                    {auditResult.categories.accessibility}
                  </span>
                  <span className="block text-xs font-semibold text-slate-700">Accessibility</span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-1">
                  <span
                    className={`text-3xl font-black ${
                      auditResult.categories.bestPractices >= 90
                        ? "text-emerald-600"
                        : "text-amber-600"
                    }`}
                  >
                    {auditResult.categories.bestPractices}
                  </span>
                  <span className="block text-xs font-semibold text-slate-700">Best Practices</span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-1">
                  <span
                    className={`text-3xl font-black ${
                      auditResult.categories.seo >= 90 ? "text-emerald-600" : "text-amber-600"
                    }`}
                  >
                    {auditResult.categories.seo}
                  </span>
                  <span className="block text-xs font-semibold text-slate-700">SEO &amp; AEO</span>
                </div>
              </div>

              {/* Core Web Vitals Real Metrics Strip */}
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 pt-3 border-t border-slate-100 text-center text-xs font-mono">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-500 block font-semibold">FCP</span>
                  <span className="text-emerald-600 font-bold">{auditResult.coreWebVitals.fcp}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-500 block font-semibold">LCP</span>
                  <span className="text-emerald-600 font-bold">{auditResult.coreWebVitals.lcp}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-500 block font-semibold">TBT</span>
                  <span
                    className={`${
                      parseInt(auditResult.coreWebVitals.tbt, 10) > 200
                        ? "text-amber-600"
                        : "text-emerald-600"
                    } font-bold`}
                  >
                    {auditResult.coreWebVitals.tbt}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-500 block font-semibold">CLS</span>
                  <span className="text-emerald-600 font-bold">{auditResult.coreWebVitals.cls}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-500 block font-semibold">Speed Index</span>
                  <span className="text-slate-800 font-bold">
                    {auditResult.coreWebVitals.speedIndex}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-500 block font-semibold">Server TTFB</span>
                  <span className="text-blue-600 font-bold">{auditResult.coreWebVitals.ttfb}</span>
                </div>
              </div>
            </div>

            {/* 2. OVERALL COMPARISON DIAL BANNER */}
            <div className="p-6 sm:p-10 rounded-3xl bg-white border border-slate-200 shadow-md relative overflow-hidden print-avoid-break">
              <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="flex-1 flex flex-col items-center md:items-start text-center md:text-left space-y-3">
                  <ScoreDial
                    score={auditResult.overallScoreCurrent}
                    label="Current Measured State"
                    grade={auditResult.gradeCurrent}
                    theme={auditResult.overallScoreCurrent >= 85 ? "success" : "danger"}
                  />
                  <p className="text-xs text-slate-600 max-w-xs text-center md:text-left">
                    {auditResult.overallScoreCurrent >= 85
                      ? `Solid web engineering foundation. High-impact headroom exists to reach guaranteed ${auditResult.overallScoreDpls}/100 peak velocity.`
                      : "Measurable drag detected in client hydration, bundle footprint, and origin server TTFB."}
                  </p>
                </div>

                <div className="flex flex-col items-center justify-center px-6 py-4 rounded-2xl bg-slate-50 border border-slate-200 text-slate-700">
                  <ArrowRight className="w-6 h-6 text-blue-600 hidden md:block" />
                  <span className="text-[10px] font-mono uppercase text-blue-700 tracking-wider font-bold">
                    Re-Engineered By
                  </span>
                  <span className="text-xs font-bold text-slate-900">{BRAND_NAME}</span>
                </div>

                <div className="flex-1 flex flex-col items-center md:items-end text-center md:text-right space-y-3">
                  <ScoreDial
                    score={auditResult.overallScoreDpls}
                    label="DPLS Engineered Target"
                    grade={auditResult.gradeDpls}
                    theme="success"
                  />
                  <p className="text-xs text-slate-600 max-w-xs text-center md:text-right">
                    Guaranteed 90+ speed tailored to {auditResult.detectedStack.framework} with dedicated engineering support.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8 pt-8 border-t border-slate-100">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
                  <span className="block text-2xl font-black text-emerald-600">
                    {auditResult.businessImpact.conversionLift}
                  </span>
                  <span className="text-xs text-slate-600 font-medium">Estimated Conversion Lift</span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
                  <span className="block text-2xl font-black text-blue-600">
                    {auditResult.businessImpact.pageSpeedMultiplier}
                  </span>
                  <span className="text-xs text-slate-600 font-medium">Speed Multiplier</span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
                  <span className="block text-2xl font-black text-teal-600">
                    {auditResult.businessImpact.bounceRateReduction}
                  </span>
                  <span className="text-xs text-slate-600 font-medium">Bounce Rate Reduction</span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
                  <span className="block text-2xl font-black text-indigo-600">
                    {auditResult.businessImpact.annualTimeSavedHours}
                  </span>
                  <span className="text-xs text-slate-600 font-medium">Manual Hours Reclaimed</span>
                </div>
              </div>
            </div>

            {/* 3. SIDE-BY-SIDE METRICS TEARDOWN */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">
                    Side-by-Side Architectural Metrics
                  </h3>
                  <p className="text-xs text-slate-600">
                    Direct comparison of current telemetry vs. DPLS engineered benchmarks.
                  </p>
                </div>
                <span className="text-xs font-mono text-emerald-800 bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-200 self-start sm:self-auto font-bold">
                  Target: {auditResult.overallScoreDpls}/100 (90+ Guaranteed)
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {auditResult.metrics.map((m, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-3xl bg-white border border-slate-200 hover:border-slate-300 transition flex flex-col justify-between space-y-4 print-avoid-break shadow-xs"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs text-slate-500 font-mono mb-2">
                        <span>{m.category}</span>
                        <span className="text-emerald-700 font-bold">{m.improvement}</span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 mb-3">{m.name}</h4>

                      <div className="grid grid-cols-2 gap-2 text-xs font-mono p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <div>
                          <span className="text-[10px] text-slate-500 block font-bold">CURRENT</span>
                          <span className="font-bold text-slate-800">{m.currentValue}</span>
                        </div>
                        <div className="text-right border-l border-slate-200 pl-2">
                          <span className="text-[10px] text-emerald-700 block font-bold">
                            DPLS TARGET
                          </span>
                          <span className="font-bold text-emerald-600">{m.dplsValue}</span>
                        </div>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-600 leading-relaxed pt-2 border-t border-slate-100">
                      {m.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 4. TECH FINGERPRINT, SECURITY, SEO & WORKFLOW AUTOMATION LEAKS */}
            <AuditDiagnosticsPanel audit={auditResult} />

            {/* 5. CRITICAL BOTTLENECKS IDENTIFIED */}
            <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6 print-avoid-break">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-amber-700 text-xs font-mono font-bold">
                  <Activity className="w-3.5 h-3.5 text-amber-600" />
                  <span>DIAGNOSTIC BOTTLENECK REPORT</span>
                </div>
                <h3 className="text-xl font-bold text-slate-900">
                  Choke-Points Detected on {auditResult.domain}
                </h3>
              </div>

              <div className="space-y-4">
                {auditResult.bottlenecks.map((b, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-4 items-start"
                  >
                    <div className="md:col-span-5 space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                            b.impact === "Critical"
                              ? "bg-rose-100 text-rose-800 border border-rose-200"
                              : b.impact === "High"
                              ? "bg-amber-100 text-amber-800 border border-amber-200"
                              : "bg-sky-100 text-sky-800 border border-sky-200"
                          }`}
                        >
                          {b.impact} Priority
                        </span>
                        <h4 className="text-sm font-bold text-slate-900">{b.title}</h4>
                      </div>
                      <p className="text-xs text-slate-600 pt-1 leading-relaxed">{b.currentIssue}</p>
                    </div>

                    <div className="md:col-span-7 p-3.5 rounded-xl bg-white border border-emerald-200 text-xs text-slate-700 space-y-1 shadow-xs">
                      <span className="text-[10px] font-mono text-emerald-700 font-bold uppercase tracking-wider block">
                        Dev Pattern Labs Engineering Fix:
                      </span>
                      <p className="leading-relaxed">{b.dplsFix}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 6. ARCHITECTURE STACK COMPARISON */}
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
                7. THREE-TIER MARKETING APPROACH & EMAIL GATE
                ============================================================== */}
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
                  Send Report to Your Email &amp; Transparent Pricing Breakdown
                </h3>
                <p className="text-slate-600 text-sm max-w-xl mx-auto">
                  Select your preferred path below and leave your email to receive this complete comparative
                  audit report, exact pricing breakdown, and step-by-step roadmap to achieve 90+ Core Web Vitals.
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
                        <span>Live Google PageSpeed 90+ verified handover</span>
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
                        Fast, fixed-scope execution to crush Core Web Vitals bottlenecks and plug your
                        biggest manual workflow leak.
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
                        <span>Verified Google PageSpeed 90+ before handover</span>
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
                        End-to-end Next.js 15 + database re-architecture, autonomous ops fabric, and
                        weekly engineering sprints.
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
                  {/* Selected Plan Pricing Callout */}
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
                      className="w-full py-4 rounded-xl bg-gradient-to-r from-blue-600 via-sky-600 to-cyan-600 text-white font-bold text-sm hover:shadow-lg hover:shadow-blue-500/25 transition flex items-center justify-center gap-2 cursor-pointer mt-2"
                    >
                      {isCapturing ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin text-white" />
                          <span>Dispatching Email &amp; Unlocking Blueprint...</span>
                        </>
                      ) : (
                        <>
                          <Unlock className="w-4 h-4 text-white" />
                          <span>
                            Send Free Comparative Report &amp; Pricing Breakdown to My Email
                          </span>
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

              {/* UNLOCKED ARCHITECTURE BLUEPRINT & PLAN ROADMAP */}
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
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  Gauge,
  Globe,
  Layers,
  MailCheck,
  Monitor,
  RefreshCw,
  Rocket,
  Share2,
  Smartphone,
  Sparkles,
  Star,
  Unlock,
} from "lucide-react";
import {
  AuditDiagnosticsPanel,
  AuditSourceBanner,
  UnlockedArchitectureBlueprint,
} from "@/components/BlueprintReportSections";
import ScoreDial from "@/components/ScoreDial";
import { BRAND_NAME, CALENDLY_URL } from "@/lib/site";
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
        colors: ["#10b981", "#38bdf8", "#34d399", "#f59e0b"],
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
    <div className="pt-24 pb-20 relative min-h-screen">
      {/* Dark BG with DPLS Branding & Light Ambient Effects */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden no-print bg-[#030712]">
        {/* Subtle dot matrix grid */}
        <div className="absolute inset-0 bg-grid-pattern opacity-60" />

        {/* Top-center radiant primary aura */}
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-[1000px] h-[550px] bg-gradient-to-b from-sky-500/20 via-emerald-500/15 to-transparent blur-[140px] animate-pulse-glow" />

        {/* Top-left electric cyan orb */}
        <div className="absolute top-28 -left-40 w-[550px] h-[550px] rounded-full bg-sky-500/15 blur-[150px] animate-float-light" />

        {/* Top-right vibrant emerald orb */}
        <div className="absolute top-44 -right-40 w-[550px] h-[550px] rounded-full bg-emerald-500/15 blur-[150px] animate-float-light" style={{ animationDelay: "-5s" }} />

        {/* Mid-section subtle violet/indigo backlight */}
        <div className="absolute top-[850px] left-1/2 -translate-x-1/2 w-[850px] h-[400px] bg-indigo-500/10 blur-[160px]" />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Print-only Executive Cover Header */}
        {auditResult && (
          <div className="print-only mb-6 pb-4 border-b border-slate-300">
            <div className="text-xs font-mono uppercase tracking-wider text-emerald-700 font-bold">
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
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-mono font-semibold border border-emerald-500/25">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Dev Pattern Labs • Comparative Architecture Teardown</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.12]">
            Pattern Blueprint &amp;{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-emerald-400 to-teal-300">
              Comparative Audit
            </span>
          </h1>

          <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
            Audit and optimize your platform for 90+ Core Web Vitals, Google Crawling compliance, and AI Reading setups (SearchGPT &amp; Perplexity) in just 24–48 hours.
          </p>

          {/* 4 Value Checks */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto text-left text-xs sm:text-sm text-slate-300 pt-2">
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
              <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>Google PageSpeed v5 Live Telemetry (FCP, LCP, TBT, CLS)</span>
            </div>
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
              <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>Google Crawling Seal (robots.txt, dynamic sitemap, canonicals)</span>
            </div>
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
              <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>AI Reading &amp; AEO Setup (Schema JSON-LD graph &amp; /llms.txt)</span>
            </div>
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
              <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>24–48h Rapid Sprint: Next.js, Django, WordPress &amp; Laravel</span>
            </div>
          </div>
        </section>

        {/* ==============================================================
            INTERACTIVE SCANNER FORM
            ============================================================== */}
        <section id="audit" className="mt-12 max-w-3xl mx-auto no-print">
          <form
            onSubmit={handleStartScan}
            className="p-4 sm:p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-2xl backdrop-blur-md space-y-5"
          >
            {/* Strategy (Desktop vs Mobile) selector */}
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-800">
              <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                Device Form Factor
              </span>
              <div className="inline-flex p-1 rounded-xl bg-slate-950 border border-slate-800 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setStrategy("desktop")}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition ${
                    strategy === "desktop"
                      ? "bg-emerald-500 text-slate-950 font-bold shadow-sm"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Desktop</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStrategy("mobile")}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition ${
                    strategy === "mobile"
                      ? "bg-emerald-500 text-slate-950 font-bold shadow-sm"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Mobile</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="https://devpatternlabs.com"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  disabled={isScanning}
                  className="w-full pl-10 pr-4 py-3 bg-slate-950/90 rounded-xl border border-slate-700/80 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={isScanning || !url.trim()}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 text-slate-950 font-bold text-sm hover:opacity-95 disabled:opacity-50 transition shadow-lg shadow-emerald-500/20 flex-shrink-0 cursor-pointer"
              >
                {isScanning ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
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

            {/* Stack / Database / Pain selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs border-t border-slate-800 text-slate-400">
              <div>
                <label className="block mb-1 font-mono text-[11px] text-slate-400">
                  Frontend Stack
                </label>
                <select
                  value={stack}
                  onChange={(e) => setStack(e.target.value)}
                  disabled={isScanning}
                  className="w-full bg-slate-950/90 border border-slate-800 rounded-lg px-2.5 py-2 text-slate-200 focus:outline-none focus:border-emerald-500 text-xs"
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
                <label className="block mb-1 font-mono text-[11px] text-slate-400">
                  Database Layer
                </label>
                <select
                  value={database}
                  onChange={(e) => setDatabase(e.target.value)}
                  disabled={isScanning}
                  className="w-full bg-slate-950/90 border border-slate-800 rounded-lg px-2.5 py-2 text-slate-200 focus:outline-none focus:border-emerald-500 text-xs"
                >
                  <option value="PostgreSQL / Supabase / Neon">PostgreSQL / Supabase / Neon</option>
                  <option value="MongoDB / Atlas">MongoDB / Atlas</option>
                  <option value="MySQL / PlanetScale">MySQL / PlanetScale</option>
                  <option value="Airtable / Google Sheets / None">Airtable / Google Sheets / None</option>
                </select>
              </div>
              <div>
                <label className="block mb-1 font-mono text-[11px] text-slate-400">
                  Top Growth Choke-Point
                </label>
                <select
                  value={painPoint}
                  onChange={(e) => setPainPoint(e.target.value)}
                  disabled={isScanning}
                  className="w-full bg-slate-950/90 border border-slate-800 rounded-lg px-2.5 py-2 text-slate-200 focus:outline-none focus:border-emerald-500 text-xs"
                >
                  <option value="performance">Slow Speeds &amp; Core Web Vitals</option>
                  <option value="conversion">Low Conversion / High Bounce</option>
                  <option value="automation">Manual Ops &amp; Workflow Leaks</option>
                  <option value="scaling">DB Latency &amp; Scaling Limits</option>
                </select>
              </div>
            </div>

            {/* Workflow Automation Leak Multi-Select */}
            <div className="pt-2 border-t border-slate-800/80 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>SELECT MANUAL WORKFLOW LEAKS TO QUANTIFY (OPTIONAL)</span>
                <span className="text-emerald-400">{manualLeaks.length} selected</span>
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
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition text-left flex items-center gap-1.5 ${
                        active
                          ? "bg-indigo-500/20 border-indigo-400 text-indigo-200"
                          : "bg-slate-950/70 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700"
                      }`}
                    >
                      <CheckCircle2
                        className={`w-3 h-3 flex-shrink-0 ${
                          active ? "text-indigo-300" : "text-slate-600"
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
            <div className="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}
        </section>

        {/* ==============================================================
            SCANNING PROGRESS TICKER
            ============================================================== */}
        {isScanning && (
          <div className="mt-10 max-w-xl mx-auto p-6 rounded-2xl bg-slate-900/80 border border-slate-800 text-center space-y-4 no-print">
            <div className="flex items-center justify-center gap-3 text-emerald-400 font-mono text-xs">
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>DIAGNOSING ARCHITECTURE &amp; METRICS ({strategy.toUpperCase()})</span>
            </div>
            <p className="text-white text-sm font-semibold">{scanSteps[scanStep]}</p>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-sky-400 to-emerald-400 h-full transition-all duration-700 ease-out"
                style={{ width: `${((scanStep + 1) / scanSteps.length) * 100}%` }}
              />
            </div>
            <p className="text-slate-400 text-xs font-mono">
              Step {scanStep + 1} of {scanSteps.length}
            </p>
          </div>
        )}

        {/* ==============================================================
            COMPARATIVE AUDIT DASHBOARD RESULTS
            ============================================================== */}
        {auditResult && !isScanning && (
          <div className="mt-14 space-y-10">
            <AuditSourceBanner audit={auditResult} />

            {/* 1. LIGHTHOUSE 4-CATEGORY SCORES */}
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4 print-avoid-break">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Gauge className="w-4 h-4 text-emerald-400" />
                  <span className="text-sm font-bold text-white">
                    {auditResult.auditSource === "google-psi"
                      ? "Google Lighthouse Verified Scores"
                      : "Lighthouse & Core Web Vitals Inspection"}
                  </span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                    {auditResult.strategy.toUpperCase()}
                  </span>
                </div>
                <span className="text-xs text-slate-400">
                  Target: <strong>{auditResult.domain}</strong>
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 text-center space-y-1">
                  <span
                    className={`text-3xl font-black ${
                      auditResult.categories.performance >= 90
                        ? "text-emerald-400"
                        : auditResult.categories.performance >= 80
                        ? "text-amber-400"
                        : "text-rose-400"
                    }`}
                  >
                    {auditResult.categories.performance}
                  </span>
                  <span className="block text-xs font-medium text-slate-300">Performance</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 text-center space-y-1">
                  <span
                    className={`text-3xl font-black ${
                      auditResult.categories.accessibility >= 90
                        ? "text-emerald-400"
                        : "text-amber-400"
                    }`}
                  >
                    {auditResult.categories.accessibility}
                  </span>
                  <span className="block text-xs font-medium text-slate-300">Accessibility</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 text-center space-y-1">
                  <span
                    className={`text-3xl font-black ${
                      auditResult.categories.bestPractices >= 90
                        ? "text-emerald-400"
                        : "text-amber-400"
                    }`}
                  >
                    {auditResult.categories.bestPractices}
                  </span>
                  <span className="block text-xs font-medium text-slate-300">Best Practices</span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 text-center space-y-1">
                  <span
                    className={`text-3xl font-black ${
                      auditResult.categories.seo >= 90 ? "text-emerald-400" : "text-amber-400"
                    }`}
                  >
                    {auditResult.categories.seo}
                  </span>
                  <span className="block text-xs font-medium text-slate-300">SEO &amp; AEO</span>
                </div>
              </div>

              {/* Core Web Vitals Real Metrics Strip */}
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-2 border-t border-slate-800/80 text-center text-xs font-mono">
                <div className="p-2 rounded bg-slate-950/50">
                  <span className="text-[10px] text-slate-500 block">FCP</span>
                  <span className="text-emerald-400 font-bold">{auditResult.coreWebVitals.fcp}</span>
                </div>
                <div className="p-2 rounded bg-slate-950/50">
                  <span className="text-[10px] text-slate-500 block">LCP</span>
                  <span className="text-emerald-400 font-bold">{auditResult.coreWebVitals.lcp}</span>
                </div>
                <div className="p-2 rounded bg-slate-950/50">
                  <span className="text-[10px] text-slate-500 block">TBT</span>
                  <span
                    className={`${
                      parseInt(auditResult.coreWebVitals.tbt, 10) > 200
                        ? "text-amber-400"
                        : "text-emerald-400"
                    } font-bold`}
                  >
                    {auditResult.coreWebVitals.tbt}
                  </span>
                </div>
                <div className="p-2 rounded bg-slate-950/50">
                  <span className="text-[10px] text-slate-500 block">CLS</span>
                  <span className="text-emerald-400 font-bold">{auditResult.coreWebVitals.cls}</span>
                </div>
                <div className="p-2 rounded bg-slate-950/50">
                  <span className="text-[10px] text-slate-500 block">Speed Index</span>
                  <span className="text-slate-300 font-bold">
                    {auditResult.coreWebVitals.speedIndex}
                  </span>
                </div>
                <div className="p-2 rounded bg-slate-950/50">
                  <span className="text-[10px] text-slate-500 block">Server TTFB</span>
                  <span className="text-sky-400 font-bold">{auditResult.coreWebVitals.ttfb}</span>
                </div>
              </div>
            </div>

            {/* 2. OVERALL COMPARISON DIAL BANNER */}
            <div className="p-6 sm:p-10 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl relative overflow-hidden print-avoid-break">
              <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="flex-1 flex flex-col items-center md:items-start text-center md:text-left space-y-3">
                  <ScoreDial
                    score={auditResult.overallScoreCurrent}
                    label="Current Measured State"
                    grade={auditResult.gradeCurrent}
                    theme={auditResult.overallScoreCurrent >= 85 ? "success" : "danger"}
                  />
                  <p className="text-xs text-slate-400 max-w-xs text-center md:text-left">
                    {auditResult.overallScoreCurrent >= 85
                      ? `Solid web engineering foundation. High-impact headroom exists to reach guaranteed ${auditResult.overallScoreDpls}/100 peak velocity.`
                      : "Measurable drag detected in client hydration, bundle footprint, and origin server TTFB."}
                  </p>
                </div>

                <div className="flex flex-col items-center justify-center px-5 py-3 rounded-2xl bg-slate-950/90 border border-slate-800 text-slate-300">
                  <ArrowRight className="w-6 h-6 text-emerald-400 hidden md:block" />
                  <span className="text-[10px] font-mono uppercase text-emerald-400 tracking-wider">
                    Re-Engineered By
                  </span>
                  <span className="text-xs font-bold text-white">{BRAND_NAME}</span>
                </div>

                <div className="flex-1 flex flex-col items-center md:items-end text-center md:text-right space-y-3">
                  <ScoreDial
                    score={auditResult.overallScoreDpls}
                    label="DPLS Engineered Target"
                    grade={auditResult.gradeDpls}
                    theme="success"
                  />
                  <p className="text-xs text-slate-400 max-w-xs text-center md:text-right">
                    Guaranteed 90+ speed tailored to {auditResult.detectedStack.framework} with dedicated engineering support.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8 pt-8 border-t border-slate-800">
                <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-center">
                  <span className="block text-2xl font-black text-emerald-400">
                    {auditResult.businessImpact.conversionLift}
                  </span>
                  <span className="text-xs text-slate-400">Estimated Conversion Lift</span>
                </div>
                <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-center">
                  <span className="block text-2xl font-black text-sky-400">
                    {auditResult.businessImpact.pageSpeedMultiplier}
                  </span>
                  <span className="text-xs text-slate-400">Speed Multiplier</span>
                </div>
                <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-center">
                  <span className="block text-2xl font-black text-teal-400">
                    {auditResult.businessImpact.bounceRateReduction}
                  </span>
                  <span className="text-xs text-slate-400">Bounce Rate Reduction</span>
                </div>
                <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-center">
                  <span className="block text-2xl font-black text-indigo-400">
                    {auditResult.businessImpact.annualTimeSavedHours}
                  </span>
                  <span className="text-xs text-slate-400">Manual Hours Reclaimed</span>
                </div>
              </div>
            </div>

            {/* 3. SIDE-BY-SIDE METRICS TEARDOWN */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-xl font-bold text-white">
                    Side-by-Side Architectural Metrics
                  </h3>
                  <p className="text-xs text-slate-400">
                    Direct comparison of current telemetry vs. DPLS engineered benchmarks.
                  </p>
                </div>
                <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/20 self-start sm:self-auto">
                  Target: {auditResult.overallScoreDpls}/100 (90+ Guaranteed)
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {auditResult.metrics.map((m, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 hover:border-slate-700 transition flex flex-col justify-between space-y-4 print-avoid-break"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs text-slate-400 font-mono mb-2">
                        <span>{m.category}</span>
                        <span className="text-emerald-400 font-semibold">{m.improvement}</span>
                      </div>
                      <h4 className="text-sm font-bold text-white mb-3">{m.name}</h4>

                      <div className="grid grid-cols-2 gap-2 text-xs font-mono p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
                        <div>
                          <span className="text-[10px] text-slate-400 block font-bold">CURRENT</span>
                          <span className="font-bold text-slate-200">{m.currentValue}</span>
                        </div>
                        <div className="text-right border-l border-slate-800 pl-2">
                          <span className="text-[10px] text-emerald-400 block font-bold">
                            DPLS TARGET
                          </span>
                          <span className="font-bold text-emerald-400">{m.dplsValue}</span>
                        </div>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-400 leading-relaxed pt-2 border-t border-slate-800/80">
                      {m.explanation}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 4. TECH FINGERPRINT, SECURITY, SEO & WORKFLOW AUTOMATION LEAKS */}
            <AuditDiagnosticsPanel audit={auditResult} />

            {/* 5. CRITICAL BOTTLENECKS IDENTIFIED */}
            <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-6 print-avoid-break">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-amber-400 text-xs font-mono">
                  <Activity className="w-3.5 h-3.5" />
                  <span>DIAGNOSTIC BOTTLENECK REPORT</span>
                </div>
                <h3 className="text-xl font-bold text-white">
                  Choke-Points Detected on {auditResult.domain}
                </h3>
              </div>

              <div className="space-y-4">
                {auditResult.bottlenecks.map((b, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 grid grid-cols-1 md:grid-cols-12 gap-4 items-start"
                  >
                    <div className="md:col-span-5 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                            b.impact === "Critical"
                              ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                              : b.impact === "High"
                              ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                              : "bg-sky-500/20 text-sky-300 border border-sky-500/30"
                          }`}
                        >
                          {b.impact} Priority
                        </span>
                        <h4 className="text-sm font-bold text-white">{b.title}</h4>
                      </div>
                      <p className="text-xs text-slate-300 pt-1 leading-relaxed">{b.currentIssue}</p>
                    </div>

                    <div className="md:col-span-7 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/20 text-xs text-slate-300 space-y-1">
                      <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-wider block">
                        Dev Pattern Labs Engineering Fix:
                      </span>
                      <p className="leading-relaxed">{b.dplsFix}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 6. ARCHITECTURE STACK COMPARISON */}
            <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-6 print-avoid-break">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-sky-400 text-xs font-mono">
                  <Layers className="w-3.5 h-3.5" />
                  <span>SYSTEM LAYER COMPARISON</span>
                </div>
                <h3 className="text-xl font-bold text-white">
                  Current Stack vs. DPLS Recommended Architecture
                </h3>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-mono">
                      <th className="py-3 px-4">System Layer</th>
                      <th className="py-3 px-4 text-slate-400">Current Detected Pattern</th>
                      <th className="py-3 px-4 text-emerald-400">DPLS Re-Engineered Architecture</th>
                      <th className="py-3 px-4 text-slate-400">Primary Benefit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {auditResult.architectureComparison.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-800/20 transition">
                        <td className="py-3.5 px-4 font-semibold text-white font-mono">
                          {row.layer}
                        </td>
                        <td className="py-3.5 px-4 text-slate-400">{row.currentStack}</td>
                        <td className="py-3.5 px-4 font-semibold text-emerald-300">
                          {row.dplsEngineered}
                        </td>
                        <td className="py-3.5 px-4 text-slate-400">{row.benefit}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ==============================================================
                7. TWO-TIER MARKETING APPROACH & EMAIL GATE
                ============================================================== */}
            <div
              id="unlock-blueprint"
              className="p-6 sm:p-10 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-[#0c1424] border-2 border-emerald-500/40 shadow-2xl relative space-y-8"
            >
              <div className="max-w-3xl mx-auto text-center space-y-3 no-print">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-mono font-semibold border border-emerald-500/30">
                  <Rocket className="w-3.5 h-3.5" />
                  <span>Next Step: Select Your Optimization Strategy</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
                  Send Report to Your Email &amp; Transparent Optimization Pricing
                </h3>
                <p className="text-slate-300 text-sm max-w-xl mx-auto">
                  Select your preferred path below and leave your email to receive this complete comparative
                  audit report, exact pricing breakdown, and step-by-step roadmap to achieve 90+ Core Web Vitals.
                </p>
              </div>

              {/* 3-PLAN MARKETING CARDS */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 max-w-6xl mx-auto items-stretch no-print">
                {/* Plan 0: 24-48h Rapid Optimization Sprint */}
                <div
                  onClick={() => setSelectedPlan("rapid24_48h")}
                  className={`cursor-pointer p-6 rounded-2xl border-2 transition relative flex flex-col justify-between ${
                    selectedPlan === "rapid24_48h"
                      ? "bg-slate-900 border-amber-400 shadow-xl shadow-amber-500/10 ring-1 ring-amber-400"
                      : "bg-slate-950/70 border-slate-800 hover:border-slate-700 opacity-85"
                  }`}
                >
                  <div className="absolute -top-3 right-5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-400 text-slate-950 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 fill-slate-950" />
                    <span>Turbo Turnaround</span>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        Plan 0 • Rapid Sprint
                      </span>
                      <span className="text-xs text-amber-300 font-mono font-bold">24–48 Hours</span>
                    </div>

                    <div>
                      <h4 className="text-lg font-bold text-white">24–48h Rapid Optimization</h4>
                      <p className="text-xs text-slate-400 mt-1">
                        Fastest turnaround to crush Core Web Vitals, seal Google crawling, and configure AI reading setups.
                      </p>
                    </div>

                    <div className="text-2xl font-black text-white">
                      $199{" "}
                      <span className="text-xs text-slate-400 font-normal">
                        / ₹9,999 fixed
                      </span>
                    </div>

                    <ul className="space-y-2 text-xs text-slate-300 pt-2 border-t border-slate-800">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                        <span>Sub-second LCP &amp; TBT purge (&lt; 35ms)</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                        <span>Google Crawling Seal (robots.txt &amp; sitemap)</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                        <span>AI Reading setup (Schema JSON-LD &amp; /llms.txt)</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                        <span>Live Google PageSpeed 90+ verified handover</span>
                      </li>
                    </ul>
                  </div>

                  <div className="pt-5 mt-4 border-t border-slate-800/80">
                    <span
                      className={`text-xs font-semibold flex items-center gap-1.5 ${
                        selectedPlan === "rapid24_48h" ? "text-amber-400" : "text-slate-400"
                      }`}
                    >
                      <input
                        type="radio"
                        name="plan"
                        checked={selectedPlan === "rapid24_48h"}
                        onChange={() => setSelectedPlan("rapid24_48h")}
                        className="accent-amber-400"
                      />
                      <span>Select 24–48h Rapid ($199)</span>
                    </span>
                  </div>
                </div>

                {/* Plan 1: Simple Tactical Approach */}
                <div
                  onClick={() => setSelectedPlan("sprint")}
                  className={`cursor-pointer p-6 rounded-2xl border-2 transition relative flex flex-col justify-between ${
                    selectedPlan === "sprint"
                      ? "bg-slate-900 border-sky-400 shadow-xl shadow-sky-500/10 ring-1 ring-sky-400"
                      : "bg-slate-950/70 border-slate-800 hover:border-slate-700 opacity-85"
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-bold bg-sky-500/10 text-sky-400 border border-sky-500/20">
                        Plan 1 • Simple Approach
                      </span>
                      <span className="text-xs text-slate-400 font-mono">14 Days Fixed</span>
                    </div>

                    <div>
                      <h4 className="text-lg font-bold text-white">14-Day Performance Sprint</h4>
                      <p className="text-xs text-slate-400 mt-1">
                        Fast, fixed-scope execution to crush Core Web Vitals bottlenecks and plug your
                        biggest manual workflow leak.
                      </p>
                    </div>

                    <div className="text-2xl font-black text-white">
                      $599{" "}
                      <span className="text-xs text-slate-400 font-normal">
                        / ₹29,999 one-time
                      </span>
                    </div>

                    <ul className="space-y-2 text-xs text-slate-300 pt-2 border-t border-slate-800">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
                        <span>Eliminate blocking TBT (&lt; 35ms) &amp; sub-second LCP</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
                        <span>Security header &amp; Schema.org AEO hardening</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
                        <span>Automate #1 workflow leak + Redis read caching</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
                        <span>Verified Google PageSpeed 90+ before handover</span>
                      </li>
                    </ul>
                  </div>

                  <div className="pt-5 mt-4 border-t border-slate-800/80">
                    <span
                      className={`text-xs font-semibold flex items-center gap-1.5 ${
                        selectedPlan === "sprint" ? "text-sky-400" : "text-slate-400"
                      }`}
                    >
                      <input
                        type="radio"
                        name="plan"
                        checked={selectedPlan === "sprint"}
                        onChange={() => setSelectedPlan("sprint")}
                        className="accent-sky-400"
                      />
                      <span>Select Plan 1 ($599 Sprint)</span>
                    </span>
                  </div>
                </div>

                {/* Plan 2: Detailed Strategic Approach */}
                <div
                  onClick={() => setSelectedPlan("retainer")}
                  className={`cursor-pointer p-6 rounded-2xl border-2 transition relative flex flex-col justify-between ${
                    selectedPlan === "retainer"
                      ? "bg-slate-900 border-emerald-400 shadow-xl shadow-emerald-500/10 ring-1 ring-emerald-400"
                      : "bg-slate-950/70 border-slate-800 hover:border-slate-700 opacity-85"
                  }`}
                >
                  <div className="absolute -top-3 right-5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-400 text-slate-950 flex items-center gap-1">
                    <Star className="w-3 h-3 fill-slate-950" />
                    <span>Recommended for Scaling</span>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        Plan 2 • Detailed Approach
                      </span>
                      <span className="text-xs text-emerald-400 font-mono">Dedicated Partner</span>
                    </div>

                    <div>
                      <h4 className="text-lg font-bold text-white">
                        Dedicated Tech Partner (Retainer)
                      </h4>
                      <p className="text-xs text-slate-400 mt-1">
                        End-to-end Next.js 15 + database re-architecture, autonomous ops fabric, and
                        weekly engineering sprints.
                      </p>
                    </div>

                    <div className="text-2xl font-black text-white">
                      $999{" "}
                      <span className="text-xs text-slate-400 font-normal">
                        / mo (or ₹49,999/mo)
                      </span>
                    </div>

                    <ul className="space-y-2 text-xs text-slate-300 pt-2 border-t border-slate-800">
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                        <span>Full Next.js 15 App Router + React 19 RSC modernization</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                        <span>Custom Drizzle DB Schemas + Upstash Redis edge sync</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                        <span>
                          Automate all {auditResult.workflowAudit?.recommendedAutomations.length || 3}{" "}
                          detected manual workflows
                        </span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                        <span>Weekly conversion &amp; feature sprints + CI telemetry</span>
                      </li>
                    </ul>
                  </div>

                  <div className="pt-5 mt-4 border-t border-slate-800/80">
                    <span
                      className={`text-xs font-semibold flex items-center gap-1.5 ${
                        selectedPlan === "retainer" ? "text-emerald-400" : "text-slate-400"
                      }`}
                    >
                      <input
                        type="radio"
                        name="plan"
                        checked={selectedPlan === "retainer"}
                        onChange={() => setSelectedPlan("retainer")}
                        className="accent-emerald-400"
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
                  <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-slate-400">Selected Optimization Plan:</span>
                      <span className="font-bold text-white">
                        {selectedPlan === "rapid24_48h"
                          ? "Plan 0 • 24–48h Rapid Sprint"
                          : selectedPlan === "sprint"
                          ? "Plan 1 • 14-Day Performance Sprint"
                          : "Plan 2 • Dedicated Engineering Retainer"}
                      </span>
                    </div>
                    <div className="font-mono font-bold text-emerald-400">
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
                        className="w-full px-4 py-3 bg-slate-950/90 rounded-xl border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-emerald-500 transition"
                      />
                      <input
                        type="email"
                        placeholder="Work Email (Where we send report) *"
                        value={leadForm.email}
                        onChange={(e) => setLeadForm({ ...leadForm, email: e.target.value })}
                        required
                        className="w-full px-4 py-3 bg-slate-950/90 rounded-xl border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-emerald-500 transition"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="tel"
                        placeholder="WhatsApp / Phone (Optional - for rapid kickoff)"
                        value={leadForm.phone}
                        onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })}
                        className="w-full px-4 py-3 bg-slate-950/90 rounded-xl border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-emerald-500 transition"
                      />
                      <input
                        type="text"
                        placeholder="Company / Website Name (Optional)"
                        value={leadForm.company}
                        onChange={(e) => setLeadForm({ ...leadForm, company: e.target.value })}
                        className="w-full px-4 py-3 bg-slate-950/90 rounded-xl border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-emerald-500 transition"
                      />
                    </div>

                    {captureError && (
                      <div className="p-2.5 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                        <span>{captureError}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={isCapturing}
                      className="w-full py-4 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 text-slate-950 font-bold text-sm hover:opacity-95 transition shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 cursor-pointer mt-2"
                    >
                      {isCapturing ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                          <span>Dispatching Email &amp; Unlocking Blueprint...</span>
                        </>
                      ) : (
                        <>
                          <Unlock className="w-4 h-4 text-slate-950" />
                          <span>
                            Send Free Comparative Report &amp; Pricing Breakdown to My Email
                          </span>
                        </>
                      )}
                    </button>

                    <div className="flex items-center justify-center gap-4 text-[11px] text-slate-400 font-mono text-center pt-1">
                      <span>✓ Instant PDF &amp; Email Delivery</span>
                      <span>✓ Zero Spam Guarantee</span>
                      <span>✓ 24–48h Handover</span>
                    </div>
                  </form>
                </div>
              ) : (
                <div className="max-w-3xl mx-auto p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-4 no-print">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                    <MailCheck className="w-6 h-6" />
                  </div>
                  <h4 className="text-lg font-bold text-white">
                    Complete Blueprint Unlocked for {leadForm.email}
                  </h4>
                  <p className="text-xs text-slate-200 max-w-xl mx-auto">
                    {captureFeedback?.message}
                  </p>

                  <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleDownloadPdf}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-slate-950 font-bold text-xs hover:bg-slate-200 transition cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download Executive PDF</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCopyShareLink}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 text-slate-200 font-bold text-xs hover:bg-slate-700 transition cursor-pointer"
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
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500/20 border border-sky-400/40 text-sky-300 font-bold text-xs hover:bg-sky-500/30 transition"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Open Dedicated Report</span>
                    </Link>

                    <a
                      href={CALENDLY_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400 transition"
                    >
                      <Calendar className="w-4 h-4" />
                      <span>Book 30-Min Architecture Call</span>
                    </a>
                  </div>
                </div>
              )}

              {/* UNLOCKED ARCHITECTURE BLUEPRINT & PLAN ROADMAP */}
              {leadUnlocked && (
                <div className="pt-6 border-t border-slate-800">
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

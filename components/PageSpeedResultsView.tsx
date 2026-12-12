"use client";

import React, { useState } from "react";
import confetti from "canvas-confetti";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  Download,
  MailCheck,
  Monitor,
  RefreshCw,
  Rocket,
  Share2,
  ShieldCheck,
  Smartphone,
  Unlock,
  X,
  Zap,
} from "lucide-react";
import type { ComparativeAuditResult, SelectedPlanType } from "@/types/audit";
import { CALENDLY_URL, WHATSAPP_URL } from "@/lib/site";

// Official Google PageSpeed Insights circular gauge
function PsiCategoryDial({
  score,
  label,
  size = 110,
}: {
  score: number;
  label: string;
  size?: number;
}) {
  const strokeWidth = 8;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  // Exact Google PSI Color Scheme:
  // 0-49: Red (#c5221f / #ea4335 / #e11d48)
  // 50-89: Orange (#c26401 / #fa7b17 / #ea580c)
  // 90-100: Green (#0b8043 / #34a853 / #059669)
  const isRed = score < 50;
  const isOrange = score >= 50 && score < 90;
  const isGreen = score >= 90;

  const strokeColor = isGreen ? "#059669" : isOrange ? "#ea580c" : "#e11d48";
  const textColor = isGreen ? "text-emerald-700" : isOrange ? "text-amber-700" : "text-rose-600";
  const bgLight = isGreen ? "bg-emerald-50" : isOrange ? "bg-amber-50" : "bg-rose-50";

  return (
    <div className="flex flex-col items-center text-center space-y-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="transform -rotate-90">
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#e2e8f0"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Progress circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            style={{
              transition: "stroke-dashoffset 1s ease-in-out",
            }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-3xl font-black font-mono tracking-tight leading-none ${textColor}`}>
            {score}
          </span>
        </div>
      </div>

      <span className="text-xs font-semibold text-slate-800 tracking-tight">{label}</span>
    </div>
  );
}

// Google PageSpeed Insights Metric Card (with metric color dot & visual bar)
function PsiMetricCard({
  name,
  value,
  description,
  rating,
  targetLabel,
}: {
  name: string;
  value: string;
  description: string;
  rating: "good" | "needs-improvement" | "poor";
  targetLabel: string;
}) {
  const dotColor =
    rating === "good" ? "bg-emerald-500" : rating === "needs-improvement" ? "bg-amber-500" : "bg-rose-500";
  const textColor =
    rating === "good" ? "text-emerald-700" : rating === "needs-improvement" ? "text-amber-700" : "text-rose-600";
  const badgeBg =
    rating === "good"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : rating === "needs-improvement"
      ? "bg-amber-50 text-amber-700 border-amber-200"
      : "bg-rose-50 text-rose-700 border-rose-200";
  const barWidth = rating === "good" ? "w-full" : rating === "needs-improvement" ? "w-2/3" : "w-1/3";

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex flex-col justify-between space-y-3 hover:border-slate-300 hover:shadow-sm transition">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${dotColor} flex-shrink-0`} />
            <span className="text-xs font-semibold text-slate-700">{name}</span>
          </div>
          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border ${badgeBg}`}>
            {rating === "good" ? "Good" : rating === "needs-improvement" ? "Moderate" : "Slow"}
          </span>
        </div>
        <div className="flex items-baseline justify-between gap-2">
          <div className={`text-2xl sm:text-3xl font-black font-mono tracking-tight ${textColor}`}>{value}</div>
          <span className="text-[10px] font-mono text-slate-400">Target {targetLabel}</span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
          <div className={`h-full rounded-full ${dotColor} ${barWidth} transition-all duration-700`} />
        </div>
      </div>
      <p className="text-[11px] text-slate-500 leading-relaxed pt-2 border-t border-slate-100">
        {description}
      </p>
    </div>
  );
}

export function PageSpeedResultsView({
  audit,
  selectedPlan,
  onSelectPlan,
}: {
  audit: ComparativeAuditResult;
  selectedPlan: SelectedPlanType;
  onSelectPlan: (plan: SelectedPlanType) => void;
}) {
  const [showModal, setShowModal] = useState(false);
  const [leadForm, setLeadForm] = useState({ name: "", email: "", phone: "", company: "" });
  const [isCapturing, setIsCapturing] = useState(false);
  const [leadCaptured, setLeadCaptured] = useState(false);
  const [captureError, setCaptureError] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [expandedOppIdx, setExpandedOppIdx] = useState<number | null>(0);

  // Dual-device state: Toggle between Mobile and Desktop PageSpeed Insights teardowns
  const [activeDevice, setActiveDevice] = useState<"mobile" | "desktop">("mobile");

  const mobileAudit = audit.mobileAudit;
  const desktopAudit = audit.desktopAudit;

  // Selected device audit breakdown
  const currentDeviceAudit =
    activeDevice === "desktop"
      ? desktopAudit || audit
      : mobileAudit || audit;

  const currentCategories = currentDeviceAudit.categories || audit.categories;
  const currentCwv = currentDeviceAudit.coreWebVitals || audit.coreWebVitals;
  const currentBottlenecks = currentDeviceAudit.bottlenecks || audit.bottlenecks;

  const performanceScore = currentCategories.performance;
  // CRUCIAL CONDITION: "only can show the button DPLS audit/popup when the overall performance 50 and below"
  const isPerformanceUnder50 = performanceScore <= 50;

  const mobileScore =
    mobileAudit?.overallScore ??
    (audit.strategy === "mobile" ? audit.overallScoreCurrent : 32);
  const desktopScore =
    desktopAudit?.overallScore ??
    (audit.strategy === "desktop" ? audit.overallScoreCurrent : 96);
  const combinedScore = Math.round((mobileScore + desktopScore) / 2);
  const targetScore = audit.techPlaybook?.optimizedScoreProjected || 92;

  // Metric status determinations
  const fcpSec = parseFloat(currentCwv.fcp) || 1.8;
  const lcpSec = parseFloat(currentCwv.lcp) || 3.2;
  const tbtMs = parseInt(currentCwv.tbt, 10) || 280;
  const clsNum = parseFloat(currentCwv.cls) || 0.05;

  const fcpRating = fcpSec <= 1.8 ? "good" : fcpSec <= 3.0 ? "needs-improvement" : "poor";
  const lcpRating = lcpSec <= 2.5 ? "good" : lcpSec <= 4.0 ? "needs-improvement" : "poor";
  const tbtRating = tbtMs <= 200 ? "good" : tbtMs <= 600 ? "needs-improvement" : "poor";
  const clsRating = clsNum <= 0.1 ? "good" : clsNum <= 0.25 ? "needs-improvement" : "poor";

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadForm.email.trim()) return;

    setIsCapturing(true);
    setCaptureError(null);

    try {
      const res = await fetch("/api/audit/capture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: leadForm.name,
          email: leadForm.email,
          phone: leadForm.phone,
          company: leadForm.company,
          url: audit.url,
          auditId: audit.id,
          currentScore: audit.overallScoreCurrent,
          dplsScore: audit.overallScoreDpls,
          bottlenecks: audit.bottlenecks,
          selectedPlan,
          manualLeaks: audit.workflowAudit?.manualLeaks || [],
          weeklyHoursWasted: audit.workflowAudit?.estimatedWeeklyHoursWasted || 0,
          shareToken: audit.shareToken,
          shareUrl: `${window.location.origin}/report/${audit.id}${
            audit.shareToken ? `?s=${encodeURIComponent(audit.shareToken)}` : ""
          }`,
          auditResult: audit,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to submit lead request.");
      }

      setLeadCaptured(true);
      if (typeof window !== "undefined") {
        (window as unknown as { dataLayer: Record<string, unknown>[] }).dataLayer =
          (window as unknown as { dataLayer: Record<string, unknown>[] }).dataLayer || [];
        (window as unknown as { dataLayer: Record<string, unknown>[] }).dataLayer.push({
          event: "generate_lead",
          form_name: "audit_results_capture",
          lead_source: "audit.devpatternlabs.com",
          selected_plan: selectedPlan,
          domain: audit.domain,
        });
      }
      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#10b981", "#38bdf8", "#0284c7"],
      });
    } catch (err: any) {
      setCaptureError(err.message || "An error occurred while submitting.");
    } finally {
      setIsCapturing(false);
    }
  };

  const handleCopyLink = () => {
    const shareUrl = `${window.location.origin}/report/${audit.id}${
      audit.shareToken ? `?s=${encodeURIComponent(audit.shareToken)}` : ""
    }`;
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <div className="space-y-8">
      {/* ==============================================================
          0. COMBINED DUAL-PLATFORM SUMMARY BAR (MOBILE + DESKTOP + VERDICT)
          ============================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Mobile Summary Tile */}
        <button
          type="button"
          onClick={() => setActiveDevice("mobile")}
          className={`p-5 rounded-2xl border text-left transition cursor-pointer flex items-center justify-between gap-4 ${
            activeDevice === "mobile"
              ? "bg-white border-blue-500 ring-2 ring-blue-500/15 shadow-md"
              : "bg-white/80 border-slate-200 hover:border-slate-300 shadow-xs"
          }`}
        >
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase tracking-wider">
              <Smartphone className="w-3.5 h-3.5 text-blue-600" />
              <span>Mobile PSI</span>
            </div>
            <div className="text-xs text-slate-600">
              {mobileScore <= 50 ? "Critical Bottlenecks" : mobileScore < 90 ? "Needs Improvement" : "Optimal"}
            </div>
          </div>
          <div
            className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center font-mono font-black text-xl border ${
              mobileScore < 50
                ? "bg-rose-50 text-rose-600 border-rose-200"
                : mobileScore < 90
                ? "bg-amber-50 text-amber-700 border-amber-200"
                : "bg-emerald-50 text-emerald-700 border-emerald-200"
            }`}
          >
            {mobileScore}
          </div>
        </button>

        {/* Desktop Summary Tile */}
        <button
          type="button"
          onClick={() => setActiveDevice("desktop")}
          className={`p-5 rounded-2xl border text-left transition cursor-pointer flex items-center justify-between gap-4 ${
            activeDevice === "desktop"
              ? "bg-white border-blue-500 ring-2 ring-blue-500/15 shadow-md"
              : "bg-white/80 border-slate-200 hover:border-slate-300 shadow-xs"
          }`}
        >
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase tracking-wider">
              <Monitor className="w-3.5 h-3.5 text-blue-600" />
              <span>Desktop PSI</span>
            </div>
            <div className="text-xs text-slate-600">
              {desktopScore <= 50 ? "Critical Bottlenecks" : desktopScore < 90 ? "Needs Improvement" : "Optimal"}
            </div>
          </div>
          <div
            className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center font-mono font-black text-xl border ${
              desktopScore < 50
                ? "bg-rose-50 text-rose-600 border-rose-200"
                : desktopScore < 90
                ? "bg-amber-50 text-amber-700 border-amber-200"
                : "bg-emerald-50 text-emerald-700 border-emerald-200"
            }`}
          >
            {desktopScore}
          </div>
        </button>

        {/* Combined DPLS Verdict + Quick Actions */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-md flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-sky-300 font-bold block">
                Combined DPLS Index
              </span>
              <span className="text-xl font-black tracking-tight">
                {combinedScore} <span className="text-xs font-normal text-slate-400">/ 100 Avg</span>
              </span>
            </div>
            <span
              className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold uppercase ${
                mobileScore <= 50 || desktopScore <= 50
                  ? "bg-rose-500/20 text-rose-300 border border-rose-400/30"
                  : "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
              }`}
            >
              {mobileScore <= 50 || desktopScore <= 50 ? "Action Needed" : "Healthy"}
            </span>
          </div>

          <div className="flex items-center gap-2 pt-2 border-t border-slate-700/80 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-semibold transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>PDF</span>
            </button>
            <button
              type="button"
              onClick={handleCopyLink}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-semibold transition cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{copiedLink ? "Copied!" : "Share"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ==============================================================
          1. EXACT GOOGLE PAGESPEED INSIGHTS CATEGORY GAUGES
          ============================================================== */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <span className="text-[11px] font-mono uppercase tracking-wider text-blue-600 font-bold block">
              Google PageSpeed Insights Teardown • {activeDevice === "desktop" ? "Desktop" : "Mobile"}
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
              <span>Performance Breakdown for <span className="italic text-[#0284c7]">{audit.domain}</span></span>
            </h2>
          </div>

          {/* Form Factor Switcher with Live Scores */}
          <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setActiveDevice("mobile")}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeDevice === "mobile"
                  ? "bg-white text-slate-900 shadow-xs border border-slate-200/80"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Smartphone className="w-3.5 h-3.5 text-blue-600" />
              <span>Mobile</span>
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold ${
                  mobileScore < 50
                    ? "bg-rose-100 text-rose-700"
                    : mobileScore < 90
                    ? "bg-amber-100 text-amber-700"
                    : "bg-emerald-100 text-emerald-700"
                }`}
              >
                {mobileScore}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveDevice("desktop")}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeDevice === "desktop"
                  ? "bg-white text-slate-900 shadow-xs border border-slate-200/80"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Monitor className="w-3.5 h-3.5 text-blue-600" />
              <span>Desktop</span>
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold ${
                  desktopScore < 50
                    ? "bg-rose-100 text-rose-700"
                    : desktopScore < 90
                    ? "bg-amber-100 text-amber-700"
                    : "bg-emerald-100 text-emerald-700"
                }`}
              >
                {desktopScore}
              </span>
            </button>
          </div>
        </div>

        {/* 4 Category Dials */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-3">
          <PsiCategoryDial score={currentCategories.performance} label="Performance" />
          <PsiCategoryDial score={currentCategories.accessibility} label="Accessibility" />
          <PsiCategoryDial score={currentCategories.bestPractices} label="Best Practices" />
          <PsiCategoryDial score={currentCategories.seo} label="SEO" />
        </div>

        {/* Official PageSpeed Score Scale Legend */}
        <div className="flex flex-wrap items-center justify-center gap-6 pt-4 border-t border-slate-100 text-xs text-slate-600 font-medium">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-rose-500 rounded-xs" style={{ clipPath: "polygon(50% 0%, 0% 100%, 100% 100%)" }} />
            <span>0–49: Poor</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-amber-500 rounded-xs" />
            <span>50–89: Needs Improvement</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full" />
            <span>90–100: Good</span>
          </div>
        </div>
      </div>

      {/* ==============================================================
          2. CORE WEB VITALS METRICS (EXACT PSI 6-METRIC GRID)
          ============================================================== */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Core Web Vitals Telemetry · {activeDevice === "desktop" ? "Desktop" : "Mobile"}
            </h3>
            <p className="text-xs text-slate-500">Lab-measured rendering timings impacting Google Search ranking &amp; conversion rate.</p>
          </div>
          <span className="text-xs text-slate-500 font-mono bg-slate-50 px-3 py-1 rounded-lg border border-slate-200 self-start sm:self-auto">
            Origin TTFB: <strong className="text-slate-900">{currentCwv.ttfb}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <PsiMetricCard
            name="First Contentful Paint (FCP)"
            value={currentCwv.fcp}
            description="Marks the time at which the first text or image is painted."
            rating={fcpRating}
            targetLabel="<= 1.8s"
          />
          <PsiMetricCard
            name="Largest Contentful Paint (LCP)"
            value={currentCwv.lcp}
            description="Marks the time at which the largest hero text or image is painted."
            rating={lcpRating}
            targetLabel="<= 2.5s"
          />
          <PsiMetricCard
            name="Total Blocking Time (TBT)"
            value={currentCwv.tbt}
            description="Time between FCP and Interactive when main-thread tasks exceeded 50ms."
            rating={tbtRating}
            targetLabel="<= 200ms"
          />
          <PsiMetricCard
            name="Cumulative Layout Shift (CLS)"
            value={currentCwv.cls}
            description="Measures unexpected visual movement of elements within the viewport."
            rating={clsRating}
            targetLabel="<= 0.1"
          />
          <PsiMetricCard
            name="Speed Index"
            value={currentCwv.speedIndex}
            description="Shows how quickly above-the-fold contents of a page are visibly populated."
            rating={fcpRating}
            targetLabel="<= 3.4s"
          />
          <PsiMetricCard
            name="Time to First Byte (TTFB)"
            value={currentCwv.ttfb}
            description="Server response time taken for the origin server to return the first byte."
            rating={parseInt(currentCwv.ttfb, 10) <= 200 ? "good" : "needs-improvement"}
            targetLabel="<= 200ms"
          />
        </div>
      </div>

      {/* ==============================================================
          3. CRUCIAL LOGIC: ONLY SHOW DPLS AUDIT BUTTON / POPUP
             WHEN OVERALL PERFORMANCE IS 50 AND BELOW
          ============================================================== */}
      {isPerformanceUnder50 ? (
        /* CASE A: PERFORMANCE <= 50 -> "we can optimize the performance of this website from this score to this." */
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-rose-50/90 via-white to-blue-50/50 border-2 border-rose-300 shadow-lg space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-2.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-mono font-bold border border-rose-200">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-600 flex-shrink-0" />
                <span>PERFORMANCE UNDER 50 ({performanceScore}/100)</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
                We can optimize the performance of this website from{" "}
                <span className="text-rose-600">{performanceScore}</span> to{" "}
                <span className="text-emerald-600">{targetScore}</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal">
                Google PageSpeed classifies this {activeDevice} score in the <strong>Poor (0–49)</strong> zone. Dev Pattern Labs can audit this platform, diagnose root-cause JS hydration &amp; server bottlenecks, and target <strong>90+ Core Web Vitals in 24–48 hours</strong> under a written scope (see{" "}
                <a href="https://devpatternlabs.com/terms-of-service/#guarantee" target="_blank" rel="noopener noreferrer" className="text-blue-700 underline font-semibold">
                  Guarantee Terms
                </a>
                ).
              </p>
            </div>

            <div className="flex flex-col gap-2 flex-shrink-0">
              <button
                type="button"
                onClick={() => setShowModal(true)}
                className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl btn-dpls-primary font-bold text-sm cursor-pointer"
              >
                <Zap className="w-4 h-4 fill-white" />
                <span>Request DPLS Re-Audit &amp; Fix Plan</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <span className="text-[11px] font-mono text-center text-slate-500 font-semibold">
                ✓ Detailed report emailed directly to you
              </span>
            </div>
          </div>

          {/* Visual Score Lift Progress Bar */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200/90 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-mono font-bold">
              <span className="text-rose-600">Current {activeDevice}: {performanceScore}/100</span>
              <span className="text-emerald-600">DPLS Target: {targetScore}/100 (+{targetScore - performanceScore} pts)</span>
            </div>
            <div className="relative w-full h-3 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="absolute left-0 top-0 bottom-0 bg-emerald-500/25 rounded-full transition-all duration-700"
                style={{ width: `${targetScore}%` }}
              />
              <div
                className="absolute left-0 top-0 bottom-0 bg-rose-500 rounded-full transition-all duration-700"
                style={{ width: `${performanceScore}%` }}
              />
            </div>
          </div>

          {/* Quick Projected Improvements */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-xs">
              <span className="text-[10px] font-mono text-slate-500 block uppercase font-bold">Target Score</span>
              <span className="text-base font-black text-emerald-600">{targetScore} / 100</span>
            </div>
            <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-xs">
              <span className="text-[10px] font-mono text-slate-500 block uppercase font-bold">Projected LCP</span>
              <span className="text-base font-black text-emerald-600">&lt; 1.2s</span>
            </div>
            <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-xs">
              <span className="text-[10px] font-mono text-slate-500 block uppercase font-bold">Projected TBT</span>
              <span className="text-base font-black text-emerald-600">&lt; 35ms</span>
            </div>
            <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-xs">
              <span className="text-[10px] font-mono text-slate-500 block uppercase font-bold">Turnaround</span>
              <span className="text-base font-black text-slate-900">24 – 48 Hours</span>
            </div>
          </div>
        </div>
      ) : (
        /* CASE B: PERFORMANCE > 50 -> DO NOT SHOW DPLS AUDIT POPUP BUTTON */
        <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/90 border border-emerald-200 text-xs text-emerald-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <span>
              <strong>Platform Performance: {performanceScore}/100 on {activeDevice}.</strong> Your website exceeds the 50/100 baseline threshold. No emergency optimization required.
            </span>
          </div>
          {activeDevice === "desktop" && mobileScore <= 50 ? (
            <button
              type="button"
              onClick={() => setActiveDevice("mobile")}
              className="text-[11px] font-mono font-bold text-rose-700 px-3 py-1.5 rounded-lg bg-white border border-rose-200 hover:bg-rose-50 transition cursor-pointer flex-shrink-0 self-start sm:self-auto"
            >
              Inspect Mobile ({mobileScore}/100) &rarr;
            </button>
          ) : (
            <span className="text-[11px] font-mono font-bold text-emerald-800 px-2.5 py-1 rounded bg-white border border-emerald-200 shadow-xs flex-shrink-0 hidden sm:inline-block">
              Passing Baseline (&gt;50)
            </span>
          )}
        </div>
      )}

      {/* ==============================================================
          4. OPPORTUNITIES & DIAGNOSTICS (INTERACTIVE PSI ACCORDIONS)
          ============================================================== */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Opportunities &amp; Diagnostics · {activeDevice === "desktop" ? "Desktop" : "Mobile"}
            </h3>
            <p className="text-xs text-slate-500">
              Click any item below to inspect the bottleneck cause and Dev Pattern Labs engineering resolution.
            </p>
          </div>
          <span className="text-[11px] font-mono font-semibold text-slate-500">
            {currentBottlenecks.length} findings
          </span>
        </div>

        <div className="space-y-2.5">
          {currentBottlenecks.map((item, idx) => {
            const isOpen = expandedOppIdx === idx;
            return (
              <div
                key={idx}
                className={`rounded-2xl border transition overflow-hidden ${
                  isOpen ? "bg-white border-blue-200 shadow-xs" : "bg-slate-50/70 border-slate-200/90 hover:bg-slate-50"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setExpandedOppIdx(isOpen ? null : idx)}
                  className="w-full p-4 flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                        item.impact === "Critical"
                          ? "bg-rose-500"
                          : item.impact === "High"
                          ? "bg-amber-500"
                          : "bg-sky-500"
                      }`}
                    />
                    <div className="min-w-0">
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate">{item.title}</h4>
                      <span className="text-[11px] text-slate-500 font-mono">{item.category}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 flex-shrink-0">
                    <span
                      className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-md border hidden sm:inline-block ${
                        item.impact === "Critical"
                          ? "bg-rose-50 text-rose-700 border-rose-200"
                          : item.impact === "High"
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : "bg-sky-50 text-sky-700 border-sky-200"
                      }`}
                    >
                      {item.impact} Impact
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-blue-600" : ""
                      }`}
                    />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-4 pb-4 pt-2 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                      <span className="text-[10px] font-mono font-bold uppercase text-rose-700 block">
                        Diagnostic Finding
                      </span>
                      <p className="text-slate-700 leading-relaxed">{item.currentIssue}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80 space-y-1">
                      <span className="text-[10px] font-mono font-bold uppercase text-emerald-700 block">
                        DPLS Engineering Fix
                      </span>
                      <p className="text-emerald-950 leading-relaxed font-medium">{item.dplsFix}</p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ==============================================================
          5. DPLS AUDIT & RE-ENGINEERING POPUP MODAL (WHEN REQUESTED)
          Captures the report and sends lead notification to devpatternlabs@gmail.com
          ============================================================== */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs no-print">
          <div className="relative w-full max-w-xl p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-2xl space-y-6 max-h-[92vh] overflow-y-auto">
            {/* Close button */}
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {!leadCaptured ? (
              <div className="space-y-5">
                <div className="space-y-1.5 pr-8">
                  <div className="inline-flex items-center gap-2 text-xs font-mono text-blue-700 font-bold">
                    <Rocket className="w-3.5 h-3.5 text-blue-600" />
                    <span>DEV PATTERN LABS RE-AUDIT &amp; OPTIMIZATION</span>
                  </div>
                  <h3 className="text-2xl font-black text-slate-900">
                    We can optimize {audit.domain} from {performanceScore} to {targetScore}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Leave your email to receive this comparative audit report, written-scope fix plan, and measured benchmark targets.
                  </p>
                </div>

                {/* Score Projection Pill */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[10px] font-mono text-slate-500 block uppercase">Current {activeDevice} Score</span>
                    <span className="text-lg font-black text-rose-600">{performanceScore} / 100</span>
                  </div>
                  <span className="text-slate-400 font-mono text-xl">&rarr;</span>
                  <div className="text-right">
                    <span className="text-[10px] font-mono text-slate-500 block uppercase">DPLS Projected Target</span>
                    <span className="text-lg font-black text-emerald-600">{targetScore} / 100</span>
                  </div>
                </div>

                {/* Plan Selector Pills */}
                <div className="space-y-2">
                  <span className="text-[11px] font-mono text-slate-600 font-semibold block uppercase">
                    Select Your Preferred Turnaround:
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectPlan("rapid24_48h")}
                      className={`p-2.5 rounded-xl border text-center transition cursor-pointer ${
                        selectedPlan === "rapid24_48h"
                          ? "bg-amber-50 border-amber-400 text-amber-950 font-bold shadow-xs ring-1 ring-amber-300"
                          : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      <span className="text-xs block">24–48h Rapid</span>
                      <span className="text-[10px] font-mono text-amber-800 font-bold">$199 fixed</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectPlan("sprint")}
                      className={`p-2.5 rounded-xl border text-center transition cursor-pointer ${
                        selectedPlan === "sprint"
                          ? "bg-blue-50 border-blue-500 text-blue-950 font-bold shadow-xs ring-1 ring-blue-300"
                          : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      <span className="text-xs block">14-Day Sprint</span>
                      <span className="text-[10px] font-mono text-blue-800 font-bold">$599 fixed</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectPlan("retainer")}
                      className={`p-2.5 rounded-xl border text-center transition cursor-pointer ${
                        selectedPlan === "retainer"
                          ? "bg-emerald-50 border-emerald-500 text-emerald-950 font-bold shadow-xs ring-1 ring-emerald-300"
                          : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      <span className="text-xs block">Retainer Partner</span>
                      <span className="text-[10px] font-mono text-emerald-800 font-bold">$999 / mo</span>
                    </button>
                  </div>
                </div>

                {/* Lead Form */}
                <form onSubmit={handleLeadSubmit} className="space-y-3 pt-1">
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
                      placeholder="Work Email (Where to send report) *"
                      value={leadForm.email}
                      onChange={(e) => setLeadForm({ ...leadForm, email: e.target.value })}
                      required
                      className="w-full px-4 py-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 placeholder-slate-400 text-xs focus:outline-none focus:border-blue-600 focus:bg-white transition"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="tel"
                      placeholder="WhatsApp / Phone (Optional)"
                      value={leadForm.phone}
                      onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 placeholder-slate-400 text-xs focus:outline-none focus:border-blue-600 focus:bg-white transition"
                    />
                    <input
                      type="text"
                      placeholder="Company Name (Optional)"
                      value={leadForm.company}
                      onChange={(e) => setLeadForm({ ...leadForm, company: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-900 placeholder-slate-400 text-xs focus:outline-none focus:border-blue-600 focus:bg-white transition"
                    />
                  </div>

                  {captureError && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 flex-shrink-0 text-rose-600" />
                      <span>{captureError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isCapturing}
                    className="w-full py-4 rounded-xl bg-gradient-to-r from-blue-600 via-sky-600 to-cyan-600 text-white font-bold text-sm hover:shadow-lg transition flex items-center justify-center gap-2 cursor-pointer mt-2"
                  >
                    {isCapturing ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-white" />
                        <span>Sending Report &amp; Notifying DPLS Team...</span>
                      </>
                    ) : (
                      <>
                        <Unlock className="w-4 h-4 text-white" />
                        <span>Send Detailed Report to My Email</span>
                      </>
                    )}
                  </button>

                  <p className="text-[11px] font-mono text-center text-slate-500 pt-1">
                    ✓ Immediate email dispatch · Lead forwarded to devpatternlabs@gmail.com
                  </p>
                </form>
              </div>
            ) : (
              /* Success Screen */
              <div className="p-4 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto border border-emerald-200">
                  <MailCheck className="w-7 h-7" />
                </div>
                <div className="space-y-1.5">
                  <h4 className="text-xl font-bold text-slate-900">
                    Detailed Report Sent to {leadForm.email}
                  </h4>
                  <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                    Our performance engineering team has also received this report at <strong>devpatternlabs@gmail.com</strong> and will review your platform architecture.
                  </p>
                </div>

                <div className="pt-3 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 font-bold text-xs hover:bg-slate-50 transition cursor-pointer shadow-xs"
                  >
                    <Download className="w-4 h-4 text-slate-700" />
                    <span>Download PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-200 transition cursor-pointer"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>{copiedLink ? "Link Copied!" : "Share Link"}</span>
                  </button>
                  <a
                    href={CALENDLY_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 transition shadow-xs"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Book 30-Min Call</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

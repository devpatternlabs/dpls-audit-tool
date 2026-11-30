"use client";

import React, { useState } from "react";
import confetti from "canvas-confetti";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Info,
  MailCheck,
  Monitor,
  RefreshCw,
  Rocket,
  Search,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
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

// Google PageSpeed Insights Metric Card (with metric color dot)
function PsiMetricCard({
  name,
  value,
  description,
  rating,
}: {
  name: string;
  value: string;
  description: string;
  rating: "good" | "needs-improvement" | "poor";
}) {
  const dotColor =
    rating === "good" ? "bg-emerald-500" : rating === "needs-improvement" ? "bg-amber-500" : "bg-rose-500";
  const textColor =
    rating === "good" ? "text-emerald-700" : rating === "needs-improvement" ? "text-amber-700" : "text-rose-600";
  const borderColor =
    rating === "good" ? "border-emerald-200" : rating === "needs-improvement" ? "border-amber-200" : "border-rose-200";

  return (
    <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between space-y-2 hover:border-slate-300 transition">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${dotColor} flex-shrink-0`} />
          <span className="text-xs font-semibold text-slate-700 font-mono">{name}</span>
        </div>
        <div className={`text-2xl font-black font-mono tracking-tight ${textColor}`}>{value}</div>
      </div>
      <p className="text-[11px] text-slate-500 leading-relaxed pt-1 border-t border-slate-100">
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
          1. EXACT GOOGLE PAGESPEED INSIGHTS CATEGORY GAUGES
          ============================================================== */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-500 font-semibold block">
              Google PageSpeed Insights Teardown
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
              <span>Performance Teardown for {audit.domain}</span>
            </h2>
          </div>

          {/* Form Factor Switcher with Live Scores */}
          <div className="inline-flex p-1.5 rounded-2xl bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => setActiveDevice("mobile")}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeDevice === "mobile"
                  ? "bg-white text-slate-900 shadow-sm border border-slate-200"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Smartphone className="w-4 h-4 text-blue-600" />
              <span>Mobile</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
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
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeDevice === "desktop"
                  ? "bg-white text-slate-900 shadow-sm border border-slate-200"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Monitor className="w-4 h-4 text-blue-600" />
              <span>Desktop</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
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
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-2">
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
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-sm font-bold text-slate-900 uppercase font-mono tracking-wider">
            METRICS (Core Web Vitals · {activeDevice === "desktop" ? "Desktop" : "Mobile"})
          </h3>
          <span className="text-xs text-slate-500 font-mono">
            Origin TTFB: <strong className="text-slate-800">{currentCwv.ttfb}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <PsiMetricCard
            name="First Contentful Paint (FCP)"
            value={currentCwv.fcp}
            description="First Contentful Paint marks the time at which the first text or image is painted."
            rating={fcpRating}
          />
          <PsiMetricCard
            name="Largest Contentful Paint (LCP)"
            value={currentCwv.lcp}
            description="Largest Contentful Paint marks the time at which the largest text or image is painted."
            rating={lcpRating}
          />
          <PsiMetricCard
            name="Total Blocking Time (TBT)"
            value={currentCwv.tbt}
            description="Sum of all time periods between FCP and Time to Interactive when task length exceeded 50ms."
            rating={tbtRating}
          />
          <PsiMetricCard
            name="Cumulative Layout Shift (CLS)"
            value={currentCwv.cls}
            description="Cumulative Layout Shift measures the movement of visible elements within the viewport."
            rating={clsRating}
          />
          <PsiMetricCard
            name="Speed Index"
            value={currentCwv.speedIndex}
            description="Speed Index shows how quickly the contents of a page are visibly populated."
            rating={fcpRating}
          />
          <PsiMetricCard
            name="Time to First Byte (TTFB)"
            value={currentCwv.ttfb}
            description="Server response time measures the time taken for the origin server to return the first byte."
            rating={parseInt(currentCwv.ttfb, 10) <= 200 ? "good" : "needs-improvement"}
          />
        </div>
      </div>

      {/* ==============================================================
          3. CRUCIAL LOGIC: ONLY SHOW DPLS AUDIT BUTTON / POPUP
             WHEN OVERALL PERFORMANCE IS 50 AND BELOW
          ============================================================== */}
      {isPerformanceUnder50 ? (
        /* CASE A: PERFORMANCE <= 50 -> "we can optimize the performance of this website from this score to this. That's the matter" */
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-rose-50/80 via-white to-amber-50/50 border-2 border-rose-300 shadow-md space-y-5 animate-in fade-in duration-300">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-mono font-bold border border-rose-200">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-600 flex-shrink-0" />
                <span>PERFORMANCE UNDER 50 DETECTED ({performanceScore}/100)</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
                We can optimize the performance of this website from {performanceScore} to {targetScore}
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal">
                Google PageSpeed classifies this {activeDevice} score in the <strong>Poor (0–49)</strong> red zone. Dev Pattern Labs can re-audit this platform, diagnose root-cause JS hydration &amp; database bottlenecks, and elevate your website to guaranteed <strong>90+ Core Web Vitals in 24–48 hours</strong> with full engineering support.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 flex-shrink-0">
              <button
                type="button"
                onClick={() => setShowModal(true)}
                className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-gradient-to-r from-blue-600 via-sky-600 to-cyan-600 text-white font-bold text-sm hover:shadow-lg hover:shadow-blue-500/25 transition cursor-pointer"
              >
                <Zap className="w-4 h-4 fill-white" />
                <span>Request DPLS Re-Audit &amp; 90+ Fix</span>
              </button>
              <span className="text-[11px] font-mono text-center text-slate-500 font-semibold">
                ✓ Full report delivered to your email
              </span>
            </div>
          </div>

          {/* Quick Projected Improvements */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-rose-200/60 text-center">
            <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-xs">
              <span className="text-[10px] font-mono text-slate-500 block uppercase font-bold">Target Score</span>
              <span className="text-base font-black text-emerald-600">{targetScore} / 100 Guaranteed</span>
            </div>
            <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-xs">
              <span className="text-[10px] font-mono text-slate-500 block uppercase font-bold">Projected LCP</span>
              <span className="text-base font-black text-emerald-600">&lt; 1.2s (Sub-second)</span>
            </div>
            <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-xs">
              <span className="text-[10px] font-mono text-slate-500 block uppercase font-bold">Projected TBT</span>
              <span className="text-base font-black text-emerald-600">&lt; 35ms (Purged)</span>
            </div>
            <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-xs">
              <span className="text-[10px] font-mono text-slate-500 block uppercase font-bold">Turnaround</span>
              <span className="text-base font-black text-slate-900">24 – 48 Hours</span>
            </div>
          </div>
        </div>
      ) : (
        /* CASE B: PERFORMANCE > 50 -> DO NOT SHOW DPLS AUDIT POPUP BUTTON */
        <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <span>
              <strong>Platform Performance: {performanceScore}/100 on {activeDevice}.</strong> Your website passes the baseline performance threshold (&gt;50). No critical emergency intervention required.
            </span>
          </div>
          <span className="text-[11px] font-mono font-bold text-emerald-800 px-2.5 py-1 rounded bg-white border border-emerald-200 shadow-xs flex-shrink-0 hidden sm:inline-block">
            Passing Baseline (&gt;50)
          </span>
        </div>
      )}

      {/* ==============================================================
          4. OPPORTUNITIES & DIAGNOSTICS (PSI ACCORDION BREAKDOWN)
          ============================================================== */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
        <div className="space-y-1 border-b border-slate-100 pb-3">
          <h3 className="text-sm font-bold text-slate-900 uppercase font-mono tracking-wider">
            OPPORTUNITIES (Estimated Savings · {activeDevice === "desktop" ? "Desktop" : "Mobile"})
          </h3>
          <p className="text-xs text-slate-500">
            These suggestions can help your page load faster. They reflect real bottlenecks identified during the simulation.
          </p>
        </div>

        <div className="space-y-2.5">
          {currentBottlenecks.map((item, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      item.impact === "Critical"
                        ? "bg-rose-500"
                        : item.impact === "High"
                        ? "bg-amber-500"
                        : "bg-sky-500"
                    }`}
                  />
                  <h4 className="text-xs font-bold text-slate-900">{item.title}</h4>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">{item.currentIssue}</p>
              </div>

              <div className="text-right flex-shrink-0">
                <span className="text-xs font-mono font-bold text-emerald-700 bg-white px-2.5 py-1 rounded border border-slate-200 shadow-xs inline-block">
                  DPLS Fix Available
                </span>
              </div>
            </div>
          ))}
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
                    Leave your email to receive this complete comparative audit report, exact architecture blueprint, and our guaranteed 24–48h optimization roadmap.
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
                    <span className="text-[10px] font-mono text-slate-500 block uppercase">DPLS Guaranteed Target</span>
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

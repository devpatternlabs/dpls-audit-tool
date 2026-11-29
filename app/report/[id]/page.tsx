"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Calendar,
  Download,
  Gauge,
  Globe,
  Layers,
  RefreshCw,
  Share2,
} from "lucide-react";
import {
  AuditDiagnosticsPanel,
  AuditSourceBanner,
  UnlockedArchitectureBlueprint,
} from "@/components/BlueprintReportSections";
import ScoreDial from "@/components/ScoreDial";
import { BRAND_NAME, CALENDLY_URL, WHATSAPP_URL } from "@/lib/site";
import type { ComparativeAuditResult, SelectedPlanType } from "@/types/audit";

function ReportViewer() {
  const params = useParams();
  const searchParams = useSearchParams();
  const id = params?.id as string;
  const snapshotToken = searchParams.get("s");
  const planParam = searchParams.get("plan");
  const initialPlan: SelectedPlanType =
    planParam === "rapid24_48h"
      ? "rapid24_48h"
      : planParam === "retainer"
      ? "retainer"
      : "sprint";

  const [report, setReport] = useState<ComparativeAuditResult | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<SelectedPlanType>(initialPlan);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (!id) return;
    const fetchReport = async () => {
      try {
        const query = snapshotToken ? `?s=${encodeURIComponent(snapshotToken)}` : "";
        const res = await fetch(`/api/report/${encodeURIComponent(id)}${query}`);
        const data = await res.json();
        if (res.ok && data.success) {
          setReport(data.data);
        } else {
          setError(data.error || "Report not found or expired.");
        }
      } catch {
        setError("Failed to load audit report.");
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [id, snapshotToken]);

  const handleCopy = () => {
    if (typeof window === "undefined") return;
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20 bg-[#f8fafc]">
        <div className="flex items-center gap-3 text-blue-700 font-mono text-sm">
          <RefreshCw className="w-5 h-5 animate-spin text-blue-600" />
          <span>Loading Executive Report...</span>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center pt-20 px-4 text-center space-y-4 bg-[#f8fafc]">
        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-200">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Report Not Found</h2>
        <p className="text-sm text-slate-600 max-w-md">
          {error || "This audit report link may have expired or was never generated."}
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 transition"
        >
          <span>Run a New Comparative Audit</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-20 min-h-screen bg-[#f8fafc]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header summary card */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm print-avoid-break">
          <div className="space-y-1.5">
            <span className="text-[11px] font-mono text-blue-700 uppercase tracking-wider block font-bold">
              Official Architecture Teardown • {BRAND_NAME}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-2.5">
              <Globe className="w-6 h-6 text-blue-600" />
              <span>{report.domain}</span>
            </h1>
            <p className="text-xs text-slate-600">
              Scanned on {new Date(report.scannedAt).toLocaleDateString()} • Form Factor:{" "}
              <span className="font-mono text-slate-800 uppercase font-semibold">{report.strategy}</span> •
              Audit ID: <code className="text-slate-800 font-mono bg-slate-100 px-1.5 py-0.5 rounded">{report.id}</code>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 no-print">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs font-bold hover:bg-slate-50 transition cursor-pointer shadow-xs"
            >
              <Download className="w-4 h-4 text-slate-600" />
              <span>Download PDF</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-200 transition cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              <span>{copiedLink ? "Link Copied!" : "Copy Share Link"}</span>
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-600 text-white text-xs font-bold hover:shadow-md transition"
            >
              <span>Scan Another Site</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <AuditSourceBanner audit={report} />

        {/* 1. LIGHTHOUSE 4-CATEGORY SCORES */}
        {report.categories && (
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-5 print-avoid-break">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Gauge className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-bold text-slate-900">
                  {report.auditSource === "google-psi"
                    ? "Google Lighthouse Verified Scores"
                    : "Lighthouse & Core Web Vitals Inspection"}
                </span>
              </div>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                {report.strategy ? report.strategy.toUpperCase() : "DESKTOP"}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-1">
                <span
                  className={`text-3xl font-black ${
                    report.categories.performance >= 90
                      ? "text-emerald-600"
                      : report.categories.performance >= 80
                      ? "text-amber-600"
                      : "text-rose-600"
                  }`}
                >
                  {report.categories.performance}
                </span>
                <span className="block text-xs font-semibold text-slate-700">Performance</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-1">
                <span
                  className={`text-3xl font-black ${
                    report.categories.accessibility >= 90 ? "text-emerald-600" : "text-amber-600"
                  }`}
                >
                  {report.categories.accessibility}
                </span>
                <span className="block text-xs font-semibold text-slate-700">Accessibility</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-1">
                <span
                  className={`text-3xl font-black ${
                    report.categories.bestPractices >= 90 ? "text-emerald-600" : "text-amber-600"
                  }`}
                >
                  {report.categories.bestPractices}
                </span>
                <span className="block text-xs font-semibold text-slate-700">Best Practices</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-1">
                <span
                  className={`text-3xl font-black ${
                    report.categories.seo >= 90 ? "text-emerald-600" : "text-amber-600"
                  }`}
                >
                  {report.categories.seo}
                </span>
                <span className="block text-xs font-semibold text-slate-700">SEO &amp; AEO</span>
              </div>
            </div>

            {report.coreWebVitals && (
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 pt-3 border-t border-slate-100 text-center text-xs font-mono">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-500 block font-semibold">FCP</span>
                  <span className="text-emerald-600 font-bold">{report.coreWebVitals.fcp}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-500 block font-semibold">LCP</span>
                  <span className="text-emerald-600 font-bold">{report.coreWebVitals.lcp}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-500 block font-semibold">TBT</span>
                  <span
                    className={`${
                      parseInt(report.coreWebVitals.tbt, 10) > 200
                        ? "text-amber-600"
                        : "text-emerald-600"
                    } font-bold`}
                  >
                    {report.coreWebVitals.tbt}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-500 block font-semibold">CLS</span>
                  <span className="text-emerald-600 font-bold">{report.coreWebVitals.cls}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-500 block font-semibold">Speed Index</span>
                  <span className="text-slate-800 font-bold">
                    {report.coreWebVitals.speedIndex}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-500 block font-semibold">Server TTFB</span>
                  <span className="text-blue-600 font-bold">{report.coreWebVitals.ttfb}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 2. COMPARISON DIAL BANNER */}
        <div className="p-6 sm:p-10 rounded-3xl bg-white border border-slate-200 shadow-md relative overflow-hidden print-avoid-break">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex-1 flex flex-col items-center md:items-start text-center md:text-left space-y-3">
              <ScoreDial
                score={report.overallScoreCurrent}
                label="Current Measured State"
                grade={report.gradeCurrent}
                theme={report.overallScoreCurrent >= 85 ? "success" : "danger"}
              />
              <p className="text-xs text-slate-600 max-w-xs text-center md:text-left">
                {report.overallScoreCurrent >= 85
                  ? `Strong base. Headroom exists to eliminate remaining TBT and achieve guaranteed ${report.overallScoreDpls}/100 peak velocity.`
                  : "Measurable bottlenecks detected in client hydration, bundle overhead, and response time."}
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
                score={report.overallScoreDpls}
                label="DPLS Engineered Target"
                grade={report.gradeDpls}
                theme="success"
              />
              <p className="text-xs text-slate-600 max-w-xs text-center md:text-right">
                Guaranteed 90+ speed tailored to {report.detectedStack?.framework || "your stack"} with dedicated engineering support.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8 pt-8 border-t border-slate-100">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
              <span className="block text-2xl font-black text-emerald-600">
                {report.businessImpact.conversionLift}
              </span>
              <span className="text-xs text-slate-600 font-medium">Estimated Conversion Lift</span>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
              <span className="block text-2xl font-black text-blue-600">
                {report.businessImpact.pageSpeedMultiplier}
              </span>
              <span className="text-xs text-slate-600 font-medium">Speed Multiplier</span>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
              <span className="block text-2xl font-black text-teal-600">
                {report.businessImpact.bounceRateReduction}
              </span>
              <span className="text-xs text-slate-600 font-medium">Bounce Rate Reduction</span>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
              <span className="block text-2xl font-black text-indigo-600">
                {report.businessImpact.annualTimeSavedHours}
              </span>
              <span className="text-xs text-slate-600 font-medium">Manual Hours Saved</span>
            </div>
          </div>
        </div>

        {/* 3. SIDE-BY-SIDE METRICS */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-slate-900">Side-by-Side Architectural Metrics</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {report.metrics.map((m, idx) => (
              <div
                key={idx}
                className="p-5 rounded-3xl bg-white border border-slate-200 flex flex-col justify-between space-y-4 print-avoid-break shadow-xs"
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
        <AuditDiagnosticsPanel audit={report} />

        {/* 5. CHOKE-POINTS IDENTIFIED */}
        {report.bottlenecks && report.bottlenecks.length > 0 && (
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6 print-avoid-break">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-amber-700 text-xs font-mono font-bold">
                <Activity className="w-3.5 h-3.5 text-amber-600" />
                <span>DIAGNOSTIC BOTTLENECK REPORT</span>
              </div>
              <h3 className="text-xl font-bold text-slate-900">
                Choke-Points Detected on {report.domain}
              </h3>
            </div>

            <div className="space-y-4">
              {report.bottlenecks.map((b, idx) => (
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
        )}

        {/* 6. SYSTEM LAYER COMPARISON */}
        {report.architectureComparison && report.architectureComparison.length > 0 && (
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6 print-avoid-break">
            <div className="inline-flex items-center gap-2 text-blue-700 text-xs font-mono font-bold">
              <Layers className="w-3.5 h-3.5 text-blue-600" />
              <span>CURRENT VS DPLS ARCHITECTURE</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-mono">
                    <th className="py-3 px-4 font-bold">System Layer</th>
                    <th className="py-3 px-4 font-bold">Current Pattern</th>
                    <th className="py-3 px-4 font-bold text-emerald-700">DPLS Target</th>
                    <th className="py-3 px-4 font-bold">Benefit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {report.architectureComparison.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/60 transition">
                      <td className="py-3.5 px-4 font-mono font-semibold text-slate-900">{row.layer}</td>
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
        )}

        {/* 7. UNLOCKED BLUEPRINT CODE & PLAN ROADMAP */}
        <div className="p-6 sm:p-10 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-8">
          <UnlockedArchitectureBlueprint
            audit={report}
            selectedPlan={selectedPlan}
            onSelectPlan={setSelectedPlan}
          />

          <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 no-print">
            <div className="text-center sm:text-left">
              <p className="text-sm font-bold text-slate-900">
                Ready to execute this roadmap with {BRAND_NAME}?
              </p>
              <p className="text-xs text-slate-600">
                Book a 30-minute live walkthrough of your Drizzle schema and sprint deliverables.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition border border-slate-200"
              >
                Chat on WhatsApp
              </a>
              <a
                href={CALENDLY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 transition shadow-xs"
              >
                <Calendar className="w-4 h-4" />
                <span>Book Architecture Call</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ReportPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center pt-20 bg-[#f8fafc]">
          <div className="flex items-center gap-3 text-blue-700 font-mono text-sm">
            <RefreshCw className="w-5 h-5 animate-spin text-blue-600" />
            <span>Loading Executive Report...</span>
          </div>
        </div>
      }
    >
      <ReportViewer />
    </Suspense>
  );
}

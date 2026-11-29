"use client";

import React, { useState } from "react";
import {
  Activity,
  Bot,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Copy,
  Cpu,
  Database,
  ExternalLink,
  FileSearch,
  Lock,
  Rocket,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Workflow,
  XCircle,
  Zap,
} from "lucide-react";
import type { ComparativeAuditResult, RoadmapPhase, SelectedPlanType } from "@/types/audit";

function StatusPill({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div className="flex items-center justify-between text-xs py-2 border-b border-slate-100 last:border-b-0">
      <span className="text-slate-600 font-medium">{label}</span>
      {ok ? (
        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          <span>Pass</span>
        </span>
      ) : (
        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
          <XCircle className="w-3.5 h-3.5 text-rose-600" />
          <span>Missing</span>
        </span>
      )}
    </div>
  );
}

export function AuditSourceBanner({ audit }: { audit: ComparativeAuditResult }) {
  if (!audit.auditSourceNote) return null;
  const isPsi = audit.auditSource === "google-psi";

  return (
    <div
      className={`px-4 py-3 rounded-2xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-sm ${
        isPsi
          ? "bg-emerald-50/90 border-emerald-200 text-emerald-900"
          : "bg-sky-50/90 border-sky-200 text-sky-900"
      }`}
    >
      <div className="flex items-center gap-2">
        {isPsi ? (
          <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
        ) : (
          <FileSearch className="w-4 h-4 text-sky-600 flex-shrink-0" />
        )}
        <span className="font-medium">{audit.auditSourceNote}</span>
      </div>
      <span className="text-[10px] font-mono uppercase px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700 font-bold self-start sm:self-auto shadow-xs">
        {isPsi ? "Google PageSpeed Insights v5 Certified" : "Live DOM & Network Inspection Engine"}
      </span>
    </div>
  );
}

export function AuditDiagnosticsPanel({ audit }: { audit: ComparativeAuditResult }) {
  const { detectedStack, googleCrawlAudit, aiReadingAudit, techPlaybook, workflowAudit } = audit;

  return (
    <div className="space-y-8">
      {/* 1. Core Technical Health Diagnostics (3 columns) */}
      {detectedStack && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 print-avoid-break">
          {/* Tech Stack Fingerprint */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-sky-700 font-bold text-sm">
                <Cpu className="w-4 h-4 text-sky-600" />
                <span>Detected Technology Profile</span>
              </div>
              <span className="text-[10px] font-mono text-slate-500 font-medium px-2 py-0.5 rounded bg-slate-100">
                {detectedStack.htmlSizeKb}KB HTML
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Framework / Core:</span>
                <span className="font-semibold text-slate-900 text-right">{detectedStack.framework}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Hosting / Edge CDN:</span>
                <span className="font-semibold text-slate-700 text-right">{detectedStack.hosting}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Backend / Data Layer:</span>
                <span className="font-semibold text-slate-700 text-right">{detectedStack.database}</span>
              </div>
              <div className="flex justify-between gap-2 pt-2.5 border-t border-slate-100">
                <span className="text-slate-500">Render-Blocking Scripts:</span>
                <span
                  className={`font-mono font-bold ${
                    detectedStack.blockingScriptsCount > 0 ? "text-amber-600" : "text-emerald-600"
                  }`}
                >
                  {detectedStack.blockingScriptsCount} of {detectedStack.scriptsCount}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Unoptimized Media:</span>
                <span
                  className={`font-mono font-bold ${
                    detectedStack.unoptimizedImagesCount > 0 ? "text-amber-600" : "text-emerald-600"
                  }`}
                >
                  {detectedStack.unoptimizedImagesCount} of {detectedStack.totalImagesCount} images
                </span>
              </div>
            </div>
          </div>

          {/* Google Crawling & Technical Indexing */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
                <Search className="w-4 h-4 text-emerald-600" />
                <span>Google Crawling Audit</span>
              </div>
              <span
                className={`text-xs font-mono font-bold px-2 py-0.5 rounded border ${
                  googleCrawlAudit && googleCrawlAudit.crawlScore >= 80
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-amber-50 text-amber-700 border-amber-200"
                }`}
              >
                {googleCrawlAudit ? `${googleCrawlAudit.crawlScore}/100` : "Audit Active"}
              </span>
            </div>

            <div className="space-y-0.5">
              <StatusPill
                ok={googleCrawlAudit?.robotsTxtReachable ?? detectedStack.seoAudit.hasRobotsTxt}
                label="/robots.txt Configuration"
              />
              <StatusPill
                ok={googleCrawlAudit?.sitemapXmlReachable ?? detectedStack.seoAudit.hasSitemapXml}
                label="/sitemap.xml Reachable"
              />
              <StatusPill
                ok={googleCrawlAudit?.hasCanonical ?? detectedStack.seoAudit.hasCanonical}
                label="Canonical Link Tag"
              />
              <StatusPill
                ok={googleCrawlAudit?.isIndexable ?? true}
                label={`Indexable Status (HTTP ${googleCrawlAudit?.httpStatusCode || 200})`}
              />
            </div>
            {googleCrawlAudit?.recommendations?.[0] && (
              <p className="text-[11px] text-amber-800 pt-2 leading-relaxed border-t border-slate-100">
                <strong className="text-amber-900 font-bold">Crawl Tip:</strong> {googleCrawlAudit.recommendations[0]}
              </p>
            )}
          </div>

          {/* AI Reading Setups & AEO Readiness */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-indigo-700 font-bold text-sm">
                <Bot className="w-4 h-4 text-indigo-600" />
                <span>AI Reading Setups (AEO)</span>
              </div>
              <span
                className={`text-xs font-mono font-bold px-2 py-0.5 rounded border ${
                  aiReadingAudit && aiReadingAudit.aiScore >= 75
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-indigo-50 text-indigo-700 border-indigo-200"
                }`}
              >
                {aiReadingAudit ? `${aiReadingAudit.aiScore}/100` : "Active"}
              </span>
            </div>

            <div className="space-y-0.5">
              <StatusPill
                ok={aiReadingAudit?.hasStructuredEntityGraph ?? detectedStack.seoAudit.schemaTypes.length > 0}
                label={`Schema.org Graph (${detectedStack.seoAudit.schemaTypes.length} Types)`}
              />
              <StatusPill
                ok={aiReadingAudit?.llmsTxtReachable ?? false}
                label="/llms.txt AI Context File"
              />
              <StatusPill
                ok={aiReadingAudit?.allowsGptBot ?? true}
                label="GPTBot / SearchGPT Permitted"
              />
              <StatusPill
                ok={aiReadingAudit?.allowsPerplexityBot ?? true}
                label="PerplexityBot Permitted"
              />
            </div>

            {detectedStack.seoAudit.schemaTypes.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 pt-2">
                {detectedStack.seoAudit.schemaTypes.slice(0, 4).map((t) => (
                  <span
                    key={t}
                    className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 font-medium"
                  >
                    {t}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-indigo-800 pt-2 leading-relaxed border-t border-slate-100">
                <strong className="text-indigo-900 font-bold">AI Tip:</strong> Add JSON-LD entity graph to appear in SearchGPT &amp; Perplexity citations.
              </p>
            )}
          </div>
        </div>
      )}

      {/* 2. Technology-Specific Optimization Playbook Card */}
      {techPlaybook && (
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-white via-sky-50/40 to-blue-50/50 border border-sky-200 shadow-sm space-y-6 print-avoid-break">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-sky-100 pb-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-blue-700 text-xs font-mono font-semibold">
                <Zap className="w-3.5 h-3.5 text-blue-600" />
                <span>TECHNOLOGY OPTIMIZATION BREAKDOWN &bull; {techPlaybook.technology.toUpperCase()}</span>
              </div>
              <h3 className="text-xl font-bold text-slate-900">
                How Much We Optimize Based on Your Technology
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold flex items-center gap-1.5 shadow-xs">
                <Clock className="w-3.5 h-3.5 text-emerald-600" />
                <span>Turnaround: {techPlaybook.turnaroundTimeline}</span>
              </span>
            </div>
          </div>

          {/* Metrics Progression */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs text-center">
              <span className="text-[10px] font-mono text-slate-500 block uppercase font-semibold">Score Lift</span>
              <div className="text-lg sm:text-xl font-black text-slate-900 mt-1">
                <span className="text-rose-600">{techPlaybook.currentScoreEstimated}</span>
                <span className="text-slate-400 mx-1.5">&rarr;</span>
                <span className="text-emerald-600">{techPlaybook.optimizedScoreProjected}/100</span>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs text-center">
              <span className="text-[10px] font-mono text-slate-500 block uppercase font-semibold">Projected LCP</span>
              <div className="text-base sm:text-lg font-bold text-emerald-600 mt-1">
                {techPlaybook.expectedLcpReduction}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs text-center">
              <span className="text-[10px] font-mono text-slate-500 block uppercase font-semibold">Projected TBT</span>
              <div className="text-base sm:text-lg font-bold text-emerald-600 mt-1">
                {techPlaybook.expectedTbtReduction}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs text-center">
              <span className="text-[10px] font-mono text-slate-500 block uppercase font-semibold">Edge TTFB</span>
              <div className="text-base sm:text-lg font-bold text-emerald-600 mt-1">
                {techPlaybook.expectedTtfbReduction}
              </div>
            </div>
          </div>

          {/* Key Tailored Actions */}
          <div className="space-y-3">
            <span className="text-xs font-mono text-slate-600 uppercase tracking-wider block font-bold">
              Tailored Optimization Blueprint for {techPlaybook.technology}:
            </span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {techPlaybook.keyOptimizations.map((action, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 p-3.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-700 shadow-xs"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <span className="leading-relaxed font-medium">{action}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Seamless Guarantee Callout */}
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-3 shadow-xs">
            <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="text-emerald-900 font-bold block mb-0.5">
                Dev Pattern Labs Engineering Guarantee:
              </strong>
              <span className="text-emerald-800 leading-relaxed">{techPlaybook.seamlessGuarantee}</span>
            </div>
          </div>
        </div>
      )}

      {/* 3. Workflow Automation Leak Audit */}
      {workflowAudit && workflowAudit.recommendedAutomations.length > 0 && (
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-5 print-avoid-break">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-indigo-700 text-xs font-mono font-semibold">
                <Workflow className="w-3.5 h-3.5 text-indigo-600" />
                <span>WORKFLOW AUTOMATION &bull; OPERATIONAL LEAK AUDIT</span>
              </div>
              <h3 className="text-xl font-bold text-slate-900">
                Identified Operational Bottlenecks &amp; Autonomous Solutions
              </h3>
            </div>
            <div className="flex items-center gap-3">
              <div className="px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-right">
                <span className="text-[10px] font-mono text-slate-500 block uppercase font-semibold">
                  Estimated Recoverable ROI
                </span>
                <span className="text-sm font-black text-emerald-600">
                  {workflowAudit.estimatedWeeklyHoursWasted} hrs/wk &bull; {workflowAudit.estimatedAnnualSavingsUsd}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {workflowAudit.recommendedAutomations.map((item) => (
              <div
                key={item.leakId}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900">{item.shortLabel || item.leakLabel}</span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 flex-shrink-0 font-semibold">
                    Saves {item.weeklyHoursSaved}h/wk
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  <strong className="text-rose-700 font-semibold">Current Leak:</strong> {item.currentManualProcess}
                </p>
                <p className="text-[11px] text-emerald-800 leading-relaxed pt-2 border-t border-slate-200">
                  <strong className="text-emerald-700 font-semibold">DPLS Automation:</strong> {item.dplsAutomationSolution}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function UnlockedArchitectureBlueprint({
  audit,
  selectedPlan,
  onSelectPlan,
}: {
  audit: ComparativeAuditResult;
  selectedPlan: SelectedPlanType;
  onSelectPlan?: (plan: SelectedPlanType) => void;
}) {
  const [activeCodeTab, setActiveCodeTab] = useState<"db" | "api">("db");
  const [copiedCode, setCopiedCode] = useState(false);

  const blueprint = audit.architectureBlueprint;

  let roadmap: RoadmapPhase[] = audit.roadmapPlan1 || [];
  if (selectedPlan === "rapid24_48h") {
    roadmap = audit.roadmapRapid24_48h?.length ? audit.roadmapRapid24_48h : audit.roadmapPlan1;
  } else if (selectedPlan === "retainer") {
    roadmap = audit.roadmapPlan2?.length ? audit.roadmapPlan2 : audit.roadmapPlan1;
  }

  const handleCopyCode = () => {
    if (!blueprint) return;
    const text = activeCodeTab === "db" ? blueprint.dbSchemaCode : blueprint.apiPatternCode;
    navigator.clipboard.writeText(text);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="space-y-8 text-left">
      {/* 1. Custom Architecture Blueprint + DB & API Schemas */}
      {blueprint && (
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-5 print-avoid-break">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-sky-700 text-xs font-mono font-semibold">
                <Database className="w-3.5 h-3.5 text-sky-600" />
                <span>CUSTOM ARCHITECTURE BLUEPRINT &bull; NEXT.JS, DB &amp; API SCHEMAS</span>
              </div>
              <h4 className="text-lg font-bold text-slate-900">
                Tailored System Synthesis for {audit.domain}
              </h4>
            </div>
            <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-200 self-start sm:self-auto flex items-center gap-1 font-semibold">
              <Sparkles className="w-3 h-3 text-sky-600" />
              <span>
                {blueprint.generatedBy === "gemini-ai"
                  ? "Gemini AI + Systems Engine"
                  : "Deterministic Architecture Engine"}
              </span>
            </span>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed p-4 rounded-2xl bg-slate-50 border border-slate-200">
            {blueprint.summary}
          </p>

          {/* Code Tabs (Screen interactive) */}
          <div className="space-y-3 no-print">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs">
                <button
                  type="button"
                  onClick={() => setActiveCodeTab("db")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono transition ${
                    activeCodeTab === "db"
                      ? "bg-white text-slate-900 font-bold shadow-xs border border-slate-200"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Database className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Drizzle PostgreSQL Schema</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCodeTab("api")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono transition ${
                    activeCodeTab === "api"
                      ? "bg-white text-slate-900 font-bold shadow-xs border border-slate-200"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5 text-sky-600" />
                  <span>Next.js 15 Edge API Route</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-mono transition border border-slate-200"
              >
                {copiedCode ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="font-bold text-emerald-700">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Snippet</span>
                  </>
                )}
              </button>
            </div>

            {/* High-Contrast Sleek Developer Terminal for Code */}
            <div className="rounded-2xl bg-[#0f172a] border border-slate-800 shadow-md overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800 bg-[#0b1120] text-xs font-mono text-slate-400">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                  <span className="ml-2 text-slate-300 font-semibold">
                    {activeCodeTab === "db" ? "src/db/schema.ts" : "app/api/pipeline/route.ts"}
                  </span>
                </div>
                <span className="text-[10px] uppercase tracking-wider text-slate-500">TypeScript</span>
              </div>
              <pre className="p-4 text-[11px] font-mono text-emerald-300 overflow-x-auto leading-relaxed">
                <code>
                  {activeCodeTab === "db" ? blueprint.dbSchemaCode : blueprint.apiPatternCode}
                </code>
              </pre>
            </div>
          </div>

          {/* Print-only view */}
          <div className="print-only space-y-3">
            <pre className="p-3 rounded-lg border text-[10px] font-mono">
              <code>{blueprint.dbSchemaCode}</code>
            </pre>
            <pre className="p-3 rounded-lg border text-[10px] font-mono">
              <code>{blueprint.apiPatternCode}</code>
            </pre>
          </div>

          {blueprint.envVarsNeeded?.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-600 pt-1">
              <span className="font-mono text-slate-900 font-semibold">Core Stack Dependencies:</span>
              {blueprint.envVarsNeeded.map((env) => (
                <span
                  key={env}
                  className="font-mono px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-700"
                >
                  {env}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2. Plan-Specific Execution Roadmap */}
      <div className="space-y-4 print-avoid-break">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h4 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-600" />
            <span>
              {selectedPlan === "rapid24_48h"
                ? "24–48 Hours Rapid Optimization Sprint (Turbo Turnaround)"
                : selectedPlan === "sprint"
                ? "Plan 1: 14-Day Performance Sprint Roadmap"
                : "Plan 2: Dedicated Tech Partner Retainer Roadmap"}
            </span>
          </h4>

          {onSelectPlan && (
            <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs no-print flex-wrap gap-1">
              <button
                type="button"
                onClick={() => onSelectPlan("rapid24_48h")}
                className={`px-3 py-1 rounded-lg font-semibold transition ${
                  selectedPlan === "rapid24_48h"
                    ? "bg-amber-400 text-slate-950 font-bold shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                24–48h Rapid ($199)
              </button>
              <button
                type="button"
                onClick={() => onSelectPlan("sprint")}
                className={`px-3 py-1 rounded-lg font-semibold transition ${
                  selectedPlan === "sprint"
                    ? "bg-blue-600 text-white font-bold shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                14-Day Sprint ($599)
              </button>
              <button
                type="button"
                onClick={() => onSelectPlan("retainer")}
                className={`px-3 py-1 rounded-lg font-semibold transition ${
                  selectedPlan === "retainer"
                    ? "bg-emerald-600 text-white font-bold shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Retainer ($999/mo)
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {roadmap.map((phase, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2.5"
            >
              <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-bold uppercase inline-block">
                {phase.days}
              </span>
              <h5 className="text-xs font-bold text-slate-900">{phase.phase}</h5>
              <p className="text-[11px] text-slate-600 font-medium leading-relaxed">{phase.focus}</p>
              <ul className="space-y-1.5 pt-2.5 border-t border-slate-100 text-[11px] text-slate-700">
                {phase.deliverables.map((item, dIdx) => (
                  <li key={dIdx} className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

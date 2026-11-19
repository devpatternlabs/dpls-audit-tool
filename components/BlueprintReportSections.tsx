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
    <div className="flex items-center justify-between text-xs py-1 border-b border-slate-800/70 last:border-b-0">
      <span className="text-slate-300">{label}</span>
      {ok ? (
        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-400">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Pass</span>
        </span>
      ) : (
        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-rose-400">
          <XCircle className="w-3.5 h-3.5" />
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
      className={`px-4 py-2.5 rounded-xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
        isPsi
          ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
          : "bg-sky-500/10 border-sky-500/30 text-sky-200"
      }`}
    >
      <div className="flex items-center gap-2">
        {isPsi ? (
          <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
        ) : (
          <FileSearch className="w-4 h-4 text-sky-400 flex-shrink-0" />
        )}
        <span>{audit.auditSourceNote}</span>
      </div>
      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-950/60 text-slate-300 self-start sm:self-auto">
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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 print-avoid-break">
          {/* Tech Stack Fingerprint */}
          <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2 text-sky-400 font-bold text-sm">
                <Cpu className="w-4 h-4" />
                <span>Detected Technology Profile</span>
              </div>
              <span className="text-[10px] font-mono text-slate-400">
                {detectedStack.htmlSizeKb}KB HTML
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Framework / Core:</span>
                <span className="font-semibold text-white text-right">{detectedStack.framework}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Hosting / Edge CDN:</span>
                <span className="font-semibold text-slate-200 text-right">{detectedStack.hosting}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Backend / Data Layer:</span>
                <span className="font-semibold text-slate-200 text-right">{detectedStack.database}</span>
              </div>
              <div className="flex justify-between gap-2 pt-2 border-t border-slate-800/80">
                <span className="text-slate-400">Render-Blocking Scripts:</span>
                <span
                  className={`font-mono font-bold ${
                    detectedStack.blockingScriptsCount > 0 ? "text-amber-400" : "text-emerald-400"
                  }`}
                >
                  {detectedStack.blockingScriptsCount} of {detectedStack.scriptsCount}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Unoptimized Media:</span>
                <span
                  className={`font-mono font-bold ${
                    detectedStack.unoptimizedImagesCount > 0 ? "text-amber-400" : "text-emerald-400"
                  }`}
                >
                  {detectedStack.unoptimizedImagesCount} of {detectedStack.totalImagesCount} images
                </span>
              </div>
            </div>
          </div>

          {/* Google Crawling & Technical Indexing */}
          <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <Search className="w-4 h-4" />
                <span>Google Crawling Audit</span>
              </div>
              <span
                className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                  googleCrawlAudit && googleCrawlAudit.crawlScore >= 80
                    ? "bg-emerald-500/15 text-emerald-400"
                    : "bg-amber-500/15 text-amber-400"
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
              <p className="text-[11px] text-amber-300/90 pt-1 leading-relaxed border-t border-slate-800/80">
                <strong className="text-amber-400">Crawl Tip:</strong> {googleCrawlAudit.recommendations[0]}
              </p>
            )}
          </div>

          {/* AI Reading Setups & AEO Readiness */}
          <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2 text-purple-400 font-bold text-sm">
                <Bot className="w-4 h-4" />
                <span>AI Reading Setups (AEO)</span>
              </div>
              <span
                className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                  aiReadingAudit && aiReadingAudit.aiScore >= 75
                    ? "bg-emerald-500/15 text-emerald-400"
                    : "bg-purple-500/15 text-purple-300"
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
              <div className="flex flex-wrap gap-1 pt-1">
                {detectedStack.seoAudit.schemaTypes.slice(0, 4).map((t) => (
                  <span
                    key={t}
                    className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/10 text-purple-300 border border-purple-500/20"
                  >
                    {t}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-purple-300/90 pt-1 leading-relaxed border-t border-slate-800/80">
                <strong className="text-purple-400">AI Tip:</strong> Add JSON-LD entity graph to appear in SearchGPT &amp; Perplexity citations.
              </p>
            )}
          </div>
        </div>
      )}

      {/* 2. Technology-Specific Optimization Playbook Card */}
      {techPlaybook && (
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-[#0e172a] border border-sky-500/30 space-y-6 print-avoid-break">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-sky-400 text-xs font-mono font-semibold">
                <Zap className="w-3.5 h-3.5" />
                <span>TECHNOLOGY OPTIMIZATION BREAKDOWN &bull; {techPlaybook.technology.toUpperCase()}</span>
              </div>
              <h3 className="text-xl font-bold text-white">
                How Much We Optimize Based on Your Technology
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono px-3 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-emerald-400" />
                <span>Turnaround: {techPlaybook.turnaroundTimeline}</span>
              </span>
            </div>
          </div>

          {/* Metrics Progression */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-center">
              <span className="text-[10px] font-mono text-slate-400 block uppercase">Score Lift</span>
              <div className="text-lg sm:text-xl font-black text-white mt-1">
                <span className="text-rose-400">{techPlaybook.currentScoreEstimated}</span>
                <span className="text-slate-500 mx-1.5">&rarr;</span>
                <span className="text-emerald-400">{techPlaybook.optimizedScoreProjected}/100</span>
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-center">
              <span className="text-[10px] font-mono text-slate-400 block uppercase">Projected LCP</span>
              <div className="text-base sm:text-lg font-bold text-emerald-400 mt-1">
                {techPlaybook.expectedLcpReduction}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-center">
              <span className="text-[10px] font-mono text-slate-400 block uppercase">Projected TBT</span>
              <div className="text-base sm:text-lg font-bold text-emerald-400 mt-1">
                {techPlaybook.expectedTbtReduction}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-center">
              <span className="text-[10px] font-mono text-slate-400 block uppercase">Edge TTFB</span>
              <div className="text-base sm:text-lg font-bold text-emerald-400 mt-1">
                {techPlaybook.expectedTtfbReduction}
              </div>
            </div>
          </div>

          {/* Key Tailored Actions */}
          <div className="space-y-2.5">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider block">
              Tailored Optimization Blueprint for {techPlaybook.technology}:
            </span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {techPlaybook.keyOptimizations.map((action, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2 p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs text-slate-200"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{action}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Seamless Guarantee Callout */}
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-200 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="text-emerald-300 font-bold block mb-0.5">
                Dev Pattern Labs Engineering Guarantee:
              </strong>
              <span>{techPlaybook.seamlessGuarantee}</span>
            </div>
          </div>
        </div>
      )}

      {/* 3. Workflow Automation Leak Audit */}
      {workflowAudit && workflowAudit.recommendedAutomations.length > 0 && (
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-5 print-avoid-break">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-indigo-400 text-xs font-mono">
                <Workflow className="w-3.5 h-3.5" />
                <span>WORKFLOW AUTOMATION &bull; OPERATIONAL LEAK AUDIT</span>
              </div>
              <h3 className="text-xl font-bold text-white">
                Identified Operational Bottlenecks &amp; Autonomous Solutions
              </h3>
            </div>
            <div className="flex items-center gap-3">
              <div className="px-3.5 py-2 rounded-xl bg-slate-950/90 border border-slate-800 text-right">
                <span className="text-[10px] font-mono text-slate-400 block uppercase">
                  Estimated Recoverable ROI
                </span>
                <span className="text-sm font-black text-emerald-400">
                  {workflowAudit.estimatedWeeklyHoursWasted} hrs/wk &bull; {workflowAudit.estimatedAnnualSavingsUsd}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {workflowAudit.recommendedAutomations.map((item) => (
              <div
                key={item.leakId}
                className="p-4 rounded-xl bg-slate-950/75 border border-slate-800 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-white">{item.shortLabel || item.leakLabel}</span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/25 flex-shrink-0">
                    Saves {item.weeklyHoursSaved}h/wk
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  <strong className="text-rose-300">Current Leak:</strong> {item.currentManualProcess}
                </p>
                <p className="text-[11px] text-emerald-300/90 leading-relaxed pt-1 border-t border-slate-800/70">
                  <strong className="text-emerald-400">DPLS Automation:</strong> {item.dplsAutomationSolution}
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
        <div className="p-6 sm:p-8 rounded-2xl bg-slate-950/85 border border-slate-800 space-y-5 print-avoid-break">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-sky-400 text-xs font-mono">
                <Database className="w-3.5 h-3.5" />
                <span>CUSTOM ARCHITECTURE BLUEPRINT &bull; NEXT.JS, DB &amp; API SCHEMAS</span>
              </div>
              <h4 className="text-lg font-bold text-white">
                Tailored System Synthesis for {audit.domain}
              </h4>
            </div>
            <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-sky-500/10 text-sky-300 border border-sky-500/25 self-start sm:self-auto flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              <span>
                {blueprint.generatedBy === "gemini-ai"
                  ? "Gemini AI + Systems Engine"
                  : "Deterministic Architecture Engine"}
              </span>
            </span>
          </div>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed p-4 rounded-xl bg-slate-900/80 border border-slate-800">
            {blueprint.summary}
          </p>

          {/* Code Tabs (Screen interactive) */}
          <div className="space-y-3 no-print">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex p-1 rounded-xl bg-slate-900 border border-slate-800 text-xs">
                <button
                  type="button"
                  onClick={() => setActiveCodeTab("db")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono transition ${
                    activeCodeTab === "db"
                      ? "bg-emerald-500 text-slate-950 font-bold"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Database className="w-3.5 h-3.5" />
                  <span>Drizzle PostgreSQL Schema</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCodeTab("api")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono transition ${
                    activeCodeTab === "api"
                      ? "bg-sky-400 text-slate-950 font-bold"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Next.js 15 Edge API Route</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono transition"
              >
                {copiedCode ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Snippet</span>
                  </>
                )}
              </button>
            </div>

            <pre className="p-4 rounded-xl bg-[#04070d] border border-slate-800 text-[11px] font-mono text-emerald-200 overflow-x-auto leading-relaxed">
              <code>
                {activeCodeTab === "db" ? blueprint.dbSchemaCode : blueprint.apiPatternCode}
              </code>
            </pre>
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
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400 pt-1">
              <span className="font-mono text-slate-300 font-semibold">Core Stack Dependencies:</span>
              {blueprint.envVarsNeeded.map((env) => (
                <span
                  key={env}
                  className="font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300"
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
          <h4 className="text-base font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-400" />
            <span>
              {selectedPlan === "rapid24_48h"
                ? "24–48 Hours Rapid Optimization Sprint (Turbo Turnaround)"
                : selectedPlan === "sprint"
                ? "Plan 1: 14-Day Performance Sprint Roadmap"
                : "Plan 2: Dedicated Tech Partner Retainer Roadmap"}
            </span>
          </h4>

          {onSelectPlan && (
            <div className="inline-flex p-1 rounded-xl bg-slate-950 border border-slate-800 text-xs no-print flex-wrap gap-1">
              <button
                type="button"
                onClick={() => onSelectPlan("rapid24_48h")}
                className={`px-3 py-1 rounded-lg font-medium transition ${
                  selectedPlan === "rapid24_48h"
                    ? "bg-amber-400 text-slate-950 font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                24–48h Rapid ($199)
              </button>
              <button
                type="button"
                onClick={() => onSelectPlan("sprint")}
                className={`px-3 py-1 rounded-lg font-medium transition ${
                  selectedPlan === "sprint"
                    ? "bg-sky-500 text-slate-950 font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                14-Day Sprint ($599)
              </button>
              <button
                type="button"
                onClick={() => onSelectPlan("retainer")}
                className={`px-3 py-1 rounded-lg font-medium transition ${
                  selectedPlan === "retainer"
                    ? "bg-emerald-500 text-slate-950 font-bold"
                    : "text-slate-400 hover:text-white"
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
              className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2"
            >
              <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase">
                {phase.days}
              </span>
              <h5 className="text-xs font-bold text-white">{phase.phase}</h5>
              <p className="text-[11px] text-slate-400 font-medium">{phase.focus}</p>
              <ul className="space-y-1.5 pt-2 border-t border-slate-800/80 text-[11px] text-slate-300">
                {phase.deliverables.map((item, dIdx) => (
                  <li key={dIdx} className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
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

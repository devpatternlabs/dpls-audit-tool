"use client";

import React, { useState } from "react";
import {
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Copy,
  Cpu,
  Database,
  FileSearch,
  Lock,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Workflow,
  XCircle,
} from "lucide-react";
import type { ComparativeAuditResult, RoadmapPhase } from "@/types/audit";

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
        {isPsi ? "Google PSI v5 Live" : "Live DOM + Network Telemetry"}
      </span>
    </div>
  );
}

export function AuditDiagnosticsPanel({ audit }: { audit: ComparativeAuditResult }) {
  const { detectedStack, workflowAudit } = audit;

  return (
    <div className="space-y-8">
      {/* Tech Fingerprint, Security Headers & SEO/AEO Grid */}
      {detectedStack && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 print-avoid-break">
          {/* 1. Tech Stack Fingerprint */}
          <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2 text-sky-400 font-bold text-sm">
                <Cpu className="w-4 h-4" />
                <span>Detected Stack Profile</span>
              </div>
              <span className="text-[10px] font-mono text-slate-400">
                {detectedStack.htmlSizeKb}KB HTML
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Framework:</span>
                <span className="font-semibold text-white text-right">{detectedStack.framework}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Hosting / CDN:</span>
                <span className="font-semibold text-slate-200 text-right">{detectedStack.hosting}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Data Layer:</span>
                <span className="font-semibold text-slate-200 text-right">{detectedStack.database}</span>
              </div>
              <div className="flex justify-between gap-2 pt-2 border-t border-slate-800/80">
                <span className="text-slate-400">Scripts (Blocking / Total):</span>
                <span
                  className={`font-mono font-bold ${
                    detectedStack.blockingScriptsCount > 0 ? "text-amber-400" : "text-emerald-400"
                  }`}
                >
                  {detectedStack.blockingScriptsCount} / {detectedStack.scriptsCount}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Legacy / Unsized Images:</span>
                <span
                  className={`font-mono font-bold ${
                    detectedStack.unoptimizedImagesCount > 0 ? "text-amber-400" : "text-emerald-400"
                  }`}
                >
                  {detectedStack.unoptimizedImagesCount} / {detectedStack.totalImagesCount}
                </span>
              </div>
            </div>
          </div>

          {/* 2. Edge Security Headers */}
          <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                {detectedStack.securityHeaders.securityScore >= 80 ? (
                  <Lock className="w-4 h-4 text-emerald-400" />
                ) : (
                  <ShieldAlert className="w-4 h-4 text-amber-400" />
                )}
                <span>Security Headers Audit</span>
              </div>
              <span
                className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                  detectedStack.securityHeaders.securityScore >= 80
                    ? "bg-emerald-500/15 text-emerald-400"
                    : "bg-amber-500/15 text-amber-400"
                }`}
              >
                {detectedStack.securityHeaders.securityScore}/100
              </span>
            </div>

            <div className="space-y-0.5">
              <StatusPill ok={detectedStack.securityHeaders.hasHsts} label="HSTS (Strict-Transport-Security)" />
              <StatusPill ok={detectedStack.securityHeaders.hasCsp} label="Content-Security-Policy (CSP)" />
              <StatusPill ok={detectedStack.securityHeaders.hasXFrameOptions} label="X-Frame-Options" />
              <StatusPill ok={detectedStack.securityHeaders.hasXContentTypeOptions} label="X-Content-Type-Options" />
              <StatusPill ok={detectedStack.securityHeaders.hasReferrerPolicy} label="Referrer-Policy" />
            </div>
          </div>

          {/* 3. SEO & AEO Telemetry */}
          <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <Search className="w-4 h-4" />
                <span>Technical SEO &amp; AEO</span>
              </div>
              <span className="text-[10px] font-mono text-slate-400">
                {detectedStack.seoAudit.schemaTypes.length} JSON-LD Entities
              </span>
            </div>

            <div className="space-y-0.5">
              <StatusPill
                ok={detectedStack.seoAudit.hasTitle}
                label={`Title Tag (${detectedStack.seoAudit.titleLength} chars)`}
              />
              <StatusPill
                ok={detectedStack.seoAudit.hasMetaDescription}
                label={`Meta Description (${detectedStack.seoAudit.metaDescriptionLength} chars)`}
              />
              <StatusPill ok={detectedStack.seoAudit.hasCanonical} label="Canonical Tag" />
              <StatusPill ok={detectedStack.seoAudit.hasRobotsTxt} label="/robots.txt Reachable" />
              <StatusPill ok={detectedStack.seoAudit.hasSitemapXml} label="/sitemap.xml Reachable" />
            </div>

            {detectedStack.seoAudit.schemaTypes.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-1">
                {detectedStack.seoAudit.schemaTypes.slice(0, 5).map((t) => (
                  <span
                    key={t}
                    className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20"
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Workflow Automation Leak Audit */}
      {workflowAudit && workflowAudit.recommendedAutomations.length > 0 && (
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-5 print-avoid-break">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-indigo-400 text-xs font-mono">
                <Workflow className="w-3.5 h-3.5" />
                <span>WORKFLOW AUTOMATION &amp; OPS LEAK AUDIT</span>
              </div>
              <h3 className="text-xl font-bold text-white">
                Manual Leaks &amp; Autonomous Re-Engineering Opportunities
              </h3>
            </div>
            <div className="flex items-center gap-3">
              <div className="px-3.5 py-2 rounded-xl bg-slate-950/90 border border-slate-800 text-right">
                <span className="text-[10px] font-mono text-slate-400 block uppercase">
                  Estimated Recoverable ROI
                </span>
                <span className="text-sm font-black text-emerald-400">
                  {workflowAudit.estimatedWeeklyHoursWasted} hrs/wk · {workflowAudit.estimatedAnnualSavingsUsd}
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
  selectedPlan: "sprint" | "retainer";
  onSelectPlan?: (plan: "sprint" | "retainer") => void;
}) {
  const [activeCodeTab, setActiveCodeTab] = useState<"db" | "api">("db");
  const [copiedCode, setCopiedCode] = useState(false);

  const blueprint = audit.architectureBlueprint;
  const roadmap: RoadmapPhase[] =
    selectedPlan === "retainer"
      ? audit.roadmapPlan2?.length
        ? audit.roadmapPlan2
        : audit.roadmap14Day
      : audit.roadmapPlan1?.length
      ? audit.roadmapPlan1
      : audit.roadmap14Day;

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
                <span>CUSTOM ARCHITECTURE BLUEPRINT • NEXT.JS, DB &amp; API SCHEMAS</span>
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

          {/* Print-only view renders both code snippets so exported PDF has full blueprint */}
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
              {selectedPlan === "sprint"
                ? "Plan 1 (Simple Approach): 14-Day Focused Execution Roadmap"
                : "Plan 2 (Detailed Approach): Full Re-Architecture & Retainer Roadmap"}
            </span>
          </h4>

          {onSelectPlan ? (
            <div className="inline-flex p-1 rounded-xl bg-slate-950 border border-slate-800 text-xs no-print">
              <button
                type="button"
                onClick={() => onSelectPlan("sprint")}
                className={`px-3 py-1 rounded-lg font-medium transition ${
                  selectedPlan === "sprint"
                    ? "bg-sky-500 text-slate-950 font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Plan 1: 14-Day Sprint ($1,800)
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
                Plan 2: Tech Partner ($2,500/mo)
              </button>
            </div>
          ) : (
            <span className="text-xs font-mono px-2.5 py-1 rounded bg-slate-800 text-slate-300">
              {selectedPlan === "sprint" ? "Simple Approach" : "Detailed Approach"}
            </span>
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

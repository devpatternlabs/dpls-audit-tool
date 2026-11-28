"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Check,
  Copy,
  Database,
  ExternalLink,
  KeyRound,
  Mail,
  RefreshCw,
  ShieldAlert,
  TrendingUp,
} from "lucide-react";
import type { LeadRecord, LeadStatus } from "@/types/audit";

const STATUS_OPTIONS: LeadStatus[] = ["New", "Pitched", "Booked", "Closed"];

function buildPitchScript(lead: LeadRecord): string {
  const firstName = lead.name.split(" ")[0] || "there";
  if (lead.selectedPlan === "rapid24_48h") {
    return `Hi ${firstName},\n\nSaw you ran PatternAudit on ${lead.domain} (scored ${lead.currentScore}/100 vs our ${lead.dplsScore}/100 target). We can optimize your Core Web Vitals to 90–99+, seal Google crawling (robots/sitemap/canonicals), and configure your AI Reading & Schema JSON-LD setup in our 24–48 Hours Rapid Sprint ($199 / ₹9,999).\n\nHere is your full interactive blueprint:\n${lead.shareUrl}\n\nCan we kick this off today to deliver your optimized site within 24–48 hours?`;
  }
  if (lead.selectedPlan === "retainer") {
    return `Hi ${firstName},\n\nThanks for running PatternAudit on ${lead.domain} (scored ${lead.currentScore}/100 vs our ${lead.dplsScore}/100 target). Looking at "${lead.topBottleneck}" and ~${lead.weeklyHoursWasted} hrs/week of manual workflow drag, Plan 2 (Dedicated Tech Partner Retainer - $999/mo or ₹49,999/mo) fits best.\n\nWe already drafted your starter Drizzle DB + Next.js Edge API schema here:\n${lead.shareUrl}\n\nOpen to a 15-min architecture walkthrough this week?`;
  }
  return `Hi ${firstName},\n\nSaw you ran PatternAudit on ${lead.domain} (current score ${lead.currentScore}/100). Your biggest quick win is resolving "${lead.topBottleneck}" and eliminating main-thread lag.\n\nIn our fixed 14-Day Sprint ($599 / ₹29,999), we ship this end-to-end and verify 95-99+ on Google PageSpeed before handover. Here is your full interactive report:\n${lead.shareUrl}\n\nWant me to walk through Day 1-14 deliverables on a quick 15-min call?`;
}

export default function AdminLeadsPage() {
  const [adminKey, setAdminKey] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [needsConfig, setNeedsConfig] = useState(false);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [storageMode, setStorageMode] = useState<string>("local-disk-memory");
  const [planFilter, setPlanFilter] = useState<"all" | "rapid24_48h" | "sprint" | "retainer">("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchLeads = useCallback(async (keyToUse: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/leads", {
        headers: keyToUse ? { "x-admin-key": keyToUse } : {},
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setLeads(data.leads || []);
        setStorageMode(data.storageMode || "local-disk-memory");
        setAuthenticated(true);
        setNeedsConfig(false);
        if (keyToUse && typeof window !== "undefined") {
          sessionStorage.setItem("dpls_admin_key", keyToUse);
        }
      } else {
        setAuthenticated(false);
        setNeedsConfig(Boolean(data.needsConfig));
        if (res.status === 401 && keyToUse) {
          setError(data.error || "Invalid admin access key.");
        } else if (data.needsConfig) {
          setError(data.error);
        }
      }
    } catch {
      setError("Failed to connect to leads endpoint.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const savedKey =
      typeof window !== "undefined" ? sessionStorage.getItem("dpls_admin_key") || "" : "";
    if (savedKey) setAdminKey(savedKey);
    fetchLeads(savedKey);
  }, [fetchLeads]);

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchLeads(adminKey.trim());
  };

  const handleStatusChange = async (id: string, status: LeadStatus) => {
    try {
      const res = await fetch("/api/admin/leads", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(adminKey ? { "x-admin-key": adminKey } : {}),
        },
        body: JSON.stringify({ id, status }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setLeads((prev) => prev.map((item) => (item.id === id ? data.lead : item)));
      }
    } catch {
      // Ignore transient UI update errors
    }
  };

  const handleCopyPitch = (lead: LeadRecord) => {
    navigator.clipboard.writeText(buildPitchScript(lead));
    setCopiedId(lead.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredLeads = leads.filter((l) =>
    planFilter === "all" ? true : l.selectedPlan === planFilter
  );

  const rapidCount = leads.filter((l) => l.selectedPlan === "rapid24_48h").length;
  const sprintCount = leads.filter((l) => l.selectedPlan === "sprint").length;
  const retainerCount = leads.filter((l) => l.selectedPlan === "retainer").length;
  const wonCount = leads.filter((l) => l.status === "Booked" || l.status === "Closed").length;

  return (
    <div className="pt-28 pb-20 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-400">
              Dev Pattern Labs • Internal Sales Command Center
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
              Captured Audit Leads &amp; Pitch Queue
            </h1>
          </div>

          {authenticated && (
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
                <Database className="w-3.5 h-3.5 text-sky-400" />
                <span>Store: {storageMode}</span>
              </span>
              <button
                type="button"
                onClick={() => fetchLeads(adminKey)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white transition cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>
            </div>
          )}
        </div>

        {!authenticated && !loading && (
          <div className="max-w-md mx-auto p-6 sm:p-8 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
              {needsConfig ? <ShieldAlert className="w-5 h-5" /> : <KeyRound className="w-5 h-5" />}
            </div>
            <h2 className="text-lg font-bold text-white">
              {needsConfig ? "Configure ADMIN_ACCESS_KEY" : "Admin Authentication Required"}
            </h2>
            {error && <p className="text-xs text-rose-300">{error}</p>}

            {!needsConfig && (
              <form onSubmit={handleAuthSubmit} className="space-y-3">
                <input
                  type="password"
                  placeholder="Enter ADMIN_ACCESS_KEY"
                  value={adminKey}
                  onChange={(e) => setAdminKey(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400 transition cursor-pointer"
                >
                  Unlock Sales Dashboard
                </button>
              </form>
            )}
          </div>
        )}

        {authenticated && (
          <>
            {/* Summary Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                <span className="text-xs text-slate-400">Total Leads Captured</span>
                <span className="block text-2xl font-black text-white mt-1">{leads.length}</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                <span className="text-xs text-slate-400">24–48h Rapid Sprint</span>
                <span className="block text-2xl font-black text-amber-400 mt-1">{rapidCount}</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                <span className="text-xs text-slate-400">Plan 1: 14-Day Sprint</span>
                <span className="block text-2xl font-black text-sky-400 mt-1">{sprintCount}</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                <span className="text-xs text-slate-400">Plan 2: Tech Partner</span>
                <span className="block text-2xl font-black text-emerald-400 mt-1">
                  {retainerCount}
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                <span className="text-xs text-slate-400">Booked / Closed</span>
                <span className="block text-2xl font-black text-emerald-300 mt-1">{wonCount}</span>
              </div>
            </div>

            {/* Filter tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex p-1 rounded-xl bg-slate-900 border border-slate-800 text-xs">
                {(
                  [
                    { id: "all", label: `All Leads (${leads.length})` },
                    { id: "rapid24_48h", label: `24–48h Rapid (${rapidCount})` },
                    { id: "sprint", label: `Plan 1 Sprint (${sprintCount})` },
                    { id: "retainer", label: `Plan 2 Retainer (${retainerCount})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPlanFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
                      planFilter === tab.id
                        ? "bg-emerald-500 text-slate-950 font-bold"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Lead List */}
            {filteredLeads.length === 0 ? (
              <div className="p-10 rounded-2xl bg-slate-900/60 border border-slate-800 text-center space-y-2">
                <TrendingUp className="w-8 h-8 text-slate-500 mx-auto" />
                <p className="text-sm font-semibold text-white">No leads captured yet</p>
                <p className="text-xs text-slate-400">
                  Run a site scan and submit the unlock gate to see prospects appear here with
                  ready-to-send Plan 1 / Plan 2 pitch scripts.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-bold text-white">{lead.name}</h3>
                          {lead.company && lead.company !== "N/A" && (
                            <span className="text-xs text-slate-400">({lead.company})</span>
                          )}
                          <span
                            className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                              lead.selectedPlan === "rapid24_48h"
                                ? "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                                : lead.selectedPlan === "retainer"
                                ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                                : "bg-sky-500/15 text-sky-300 border border-sky-500/30"
                            }`}
                          >
                            {lead.selectedPlan === "rapid24_48h"
                              ? "24–48h Rapid Sprint ($199)"
                              : lead.selectedPlan === "retainer"
                              ? "Plan 2: Tech Partner ($999/mo)"
                              : "Plan 1: 14-Day Sprint ($599)"}
                          </span>
                          <span
                            className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                              lead.emailSent
                                ? "bg-emerald-500/10 text-emerald-400"
                                : "bg-slate-800 text-slate-400"
                            }`}
                          >
                            {lead.emailSent ? "Email Sent (Resend)" : `Email: ${lead.emailProvider}`}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
                          <a
                            href={`mailto:${lead.email}`}
                            className="inline-flex items-center gap-1 text-sky-400 hover:underline"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            <span>{lead.email}</span>
                          </a>
                          {lead.phone && (
                            <a
                              href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, "")}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-emerald-400 hover:underline font-mono"
                            >
                              <span>WhatsApp: {lead.phone}</span>
                            </a>
                          )}
                          <span className="font-mono text-slate-400">
                            Site: <strong className="text-white">{lead.domain}</strong>
                          </span>
                          <span className="font-mono text-amber-400">
                            Score: {lead.currentScore}/100 → {lead.dplsScore}/100
                          </span>
                          <span className="font-mono text-indigo-300">
                            Leak: ~{lead.weeklyHoursWasted}h/wk
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <select
                          value={lead.status}
                          onChange={(e) =>
                            handleStatusChange(lead.id, e.target.value as LeadStatus)
                          }
                          className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-emerald-500"
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              Status: {st}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => handleCopyPitch(lead)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/25 text-xs font-semibold transition cursor-pointer"
                        >
                          {copiedId === lead.id ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Pitch Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy Pitch Email</span>
                            </>
                          )}
                        </button>

                        {lead.shareUrl && (
                          <a
                            href={lead.shareUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Report</span>
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span>
                        <strong className="text-slate-300">Top Choke-Point:</strong>{" "}
                        {lead.topBottleneck}
                      </span>
                      <span className="font-mono text-slate-500">
                        Captured {new Date(lead.createdAt).toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

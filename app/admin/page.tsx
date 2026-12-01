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
    <div className="pt-8 sm:pt-12 pb-20 min-h-screen bg-[#f8fafc]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-blue-700 font-bold">
              Dev Pattern Labs • Internal Sales Command Center
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
              Captured Audit Leads &amp; Pitch Queue
            </h1>
          </div>

          {authenticated && (
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 shadow-xs">
                <Database className="w-3.5 h-3.5 text-blue-600" />
                <span>Store: {storageMode}</span>
              </span>
              <button
                type="button"
                onClick={() => fetchLeads(adminKey)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-800 transition cursor-pointer shadow-xs"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-blue-600 ${loading ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>
            </div>
          )}
        </div>

        {!authenticated && !loading && (
          <div className="max-w-md mx-auto p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-lg space-y-4">
            <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center">
              {needsConfig ? <ShieldAlert className="w-5 h-5" /> : <KeyRound className="w-5 h-5" />}
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              {needsConfig ? "Configure ADMIN_ACCESS_KEY" : "Admin Authentication Required"}
            </h2>
            {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}

            {!needsConfig && (
              <form onSubmit={handleAuthSubmit} className="space-y-3">
                <input
                  type="password"
                  placeholder="Enter ADMIN_ACCESS_KEY"
                  value={adminKey}
                  onChange={(e) => setAdminKey(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white transition"
                />
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl btn-dpls-primary font-bold text-xs cursor-pointer"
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
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-500 font-medium">Total Leads Captured</span>
                <span className="block text-2xl font-black text-slate-900 mt-1">{leads.length}</span>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-500 font-medium">24–48h Rapid Sprint</span>
                <span className="block text-2xl font-black text-amber-600 mt-1">{rapidCount}</span>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-500 font-medium">Plan 1: 14-Day Sprint</span>
                <span className="block text-2xl font-black text-blue-600 mt-1">{sprintCount}</span>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-500 font-medium">Plan 2: Tech Partner</span>
                <span className="block text-2xl font-black text-emerald-600 mt-1">
                  {retainerCount}
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
                <span className="text-xs text-slate-500 font-medium">Booked / Closed</span>
                <span className="block text-2xl font-black text-emerald-700 mt-1">{wonCount}</span>
              </div>
            </div>

            {/* Filter tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs flex-wrap gap-1">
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
                    className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                      planFilter === tab.id
                        ? "bg-white text-slate-900 font-bold shadow-xs border border-slate-200"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Lead List */}
            {filteredLeads.length === 0 ? (
              <div className="p-10 rounded-3xl bg-white border border-slate-200 shadow-xs text-center space-y-2">
                <TrendingUp className="w-8 h-8 text-slate-400 mx-auto" />
                <p className="text-sm font-semibold text-slate-900">No leads captured yet</p>
                <p className="text-xs text-slate-600">
                  Run a site scan and submit the unlock gate to see prospects appear here with
                  ready-to-send Plan 1 / Plan 2 pitch scripts.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="p-5 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-4"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-bold text-slate-900">{lead.name}</h3>
                          {lead.company && lead.company !== "N/A" && (
                            <span className="text-xs text-slate-500">({lead.company})</span>
                          )}
                          <span
                            className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                              lead.selectedPlan === "rapid24_48h"
                                ? "bg-amber-50 text-amber-800 border border-amber-200"
                                : lead.selectedPlan === "retainer"
                                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                : "bg-blue-50 text-blue-800 border border-blue-200"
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
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-slate-100 text-slate-600 border border-slate-200"
                            }`}
                          >
                            {lead.emailSent ? "Email Sent (Resend)" : `Email: ${lead.emailProvider}`}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                          <a
                            href={`mailto:${lead.email}`}
                            className="inline-flex items-center gap-1 text-blue-600 hover:underline font-medium"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            <span>{lead.email}</span>
                          </a>
                          {lead.phone && (
                            <a
                              href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, "")}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-emerald-700 hover:underline font-mono font-medium"
                            >
                              <span>WhatsApp: {lead.phone}</span>
                            </a>
                          )}
                          <span className="font-mono text-slate-600">
                            Site: <strong className="text-slate-900">{lead.domain}</strong>
                          </span>
                          <span className="font-mono text-amber-700 font-semibold">
                            Score: {lead.currentScore}/100 &rarr; {lead.dplsScore}/100
                          </span>
                          <span className="font-mono text-indigo-700">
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
                          className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-mono text-slate-800 focus:outline-none focus:border-blue-600"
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
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100 text-xs font-semibold transition cursor-pointer"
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
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition border border-slate-200"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Report</span>
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-500 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span>
                        <strong className="text-slate-700">Top Choke-Point:</strong>{" "}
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

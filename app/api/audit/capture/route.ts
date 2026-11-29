import { NextResponse } from "next/server";
import { sendAuditReportEmail } from "@/lib/email";
import {
  encodeSnapshotToken,
  getAuditFromStore,
  saveAuditToStore,
  saveLeadToStore,
} from "@/lib/storage";
import type { ComparativeAuditResult, LeadCapturePayload, LeadRecord, SelectedPlanType } from "@/types/audit";

function buildShareUrl(request: Request, auditId: string, token?: string): string {
  const envOrigin = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  let origin = envOrigin;
  if (!origin) {
    try {
      origin = new URL(request.url).origin;
    } catch {
      origin = "https://dpls-audit-tool.vercel.app";
    }
  }
  return token
    ? `${origin}/report/${auditId}?s=${encodeURIComponent(token)}`
    : `${origin}/report/${auditId}`;
}

export async function POST(request: Request) {
  try {
    const body: LeadCapturePayload = await request.json();
    const {
      name,
      email,
      phone,
      url,
      company,
      currentScore,
      dplsScore,
      bottlenecks,
      auditId,
      selectedPlan,
      manualLeaks,
      weeklyHoursWasted,
      shareToken,
      auditResult,
    } = body;

    if (!email || !url) {
      return NextResponse.json(
        { error: "Work email and website URL are required." },
        { status: 400 }
      );
    }

    const planKey: SelectedPlanType =
      selectedPlan === "retainer"
        ? "retainer"
        : selectedPlan === "rapid24_48h"
        ? "rapid24_48h"
        : "sprint";
    const planLabel =
      planKey === "rapid24_48h"
        ? "Plan 0: 24–48 Hours Rapid Optimization Sprint (Turbo Turnaround - $199 / ₹9,999)"
        : planKey === "retainer"
        ? "Plan 2: Dedicated Tech Partner (Monthly Retainer - $999/mo / ₹49,999/mo)"
        : "Plan 1: 14-Day Performance Sprint (Sprint Approach - $599 / ₹29,999)";

    const resolvedAuditId =
      auditId ||
      auditResult?.id ||
      `dpls-aud_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`;

    let hydratedAudit: ComparativeAuditResult | null = await getAuditFromStore(
      resolvedAuditId,
      shareToken
    );
    if (!hydratedAudit && auditResult) {
      hydratedAudit = auditResult;
      await saveAuditToStore(resolvedAuditId, hydratedAudit);
    }

    const effectiveToken =
      shareToken ||
      hydratedAudit?.shareToken ||
      (hydratedAudit ? encodeSnapshotToken(hydratedAudit) : "");

    const shareUrl = body.shareUrl || buildShareUrl(request, resolvedAuditId, effectiveToken);

    let domain = url.trim();
    try {
      domain = new URL(
        domain.startsWith("http") ? domain : `https://${domain}`
      ).hostname;
    } catch {
      // Keep string as domain fallback
    }

    const recipientName = name?.trim() || "Founder / Tech Lead";
    const resolvedScore =
      hydratedAudit?.overallScoreCurrent ?? (typeof currentScore === "number" ? currentScore : 0);
    const resolvedDplsScore = hydratedAudit?.overallScoreDpls ?? dplsScore ?? 99;
    const resolvedBottlenecks = hydratedAudit?.bottlenecks || bottlenecks || [];

    // 1. Send Complete Comparative Report Email via Resend (when RESEND_API_KEY is configured)
    let emailStatus: { sent: boolean; provider: string; error?: string; messageId?: string } = {
      sent: false,
      provider: "unconfigured",
    };

    if (hydratedAudit) {
      emailStatus = await sendAuditReportEmail({
        to: email.trim(),
        recipientName,
        selectedPlan: planKey,
        audit: hydratedAudit,
        shareUrl,
        phone: phone?.trim(),
        company: company?.trim(),
      });
    }

    // 2. Save Lead Record to persistent store for /admin Sales Command Center
    const nowIso = new Date().toISOString();
    const leadId = `lead_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`;
    const leadRecord: LeadRecord = {
      id: leadId,
      name: recipientName,
      email: email.trim(),
      phone: phone?.trim() || undefined,
      company: company?.trim() || "N/A",
      url: url.trim(),
      domain,
      auditId: resolvedAuditId,
      currentScore: resolvedScore,
      dplsScore: resolvedDplsScore,
      selectedPlan: planKey,
      bottlenecksCount: Array.isArray(resolvedBottlenecks) ? resolvedBottlenecks.length : 0,
      topBottleneck:
        Array.isArray(resolvedBottlenecks) && resolvedBottlenecks[0]
          ? resolvedBottlenecks[0].title || String(resolvedBottlenecks[0])
          : "Performance & Automation Tuning",
      manualLeaks:
        hydratedAudit?.workflowAudit.manualLeaks ||
        (Array.isArray(manualLeaks) ? manualLeaks : []),
      weeklyHoursWasted:
        hydratedAudit?.workflowAudit.estimatedWeeklyHoursWasted ??
        (typeof weeklyHoursWasted === "number" ? weeklyHoursWasted : 8),
      emailSent: emailStatus.sent,
      emailProvider: emailStatus.provider,
      shareUrl,
      status: "New",
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    await saveLeadToStore(leadRecord);

    const bottlenecksSummary =
      Array.isArray(resolvedBottlenecks) && resolvedBottlenecks.length > 0
        ? resolvedBottlenecks.map((b: any) => b.title || b).join(", ")
        : "N/A";

    // 3. Dispatch to Discord / Slack / Custom Webhooks
    if (process.env.DISCORD_WEBHOOK_URL) {
      await fetch(process.env.DISCORD_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          embeds: [
            {
              title: "⚡ NEW HIGH-INTENT LEAD: Comparative Audit Unlocked",
              color: 0x10b981,
              description: `Client requested blueprint for **${url.trim()}** ([Open Report](${shareUrl}))`,
              fields: [
                { name: "👤 Contact Name", value: recipientName, inline: true },
                { name: "📧 Work Email", value: email.trim(), inline: true },
                { name: "🏢 Company", value: company?.trim() || "N/A", inline: true },
                { name: "🎯 Selected Plan", value: planLabel, inline: false },
                {
                  name: "📉 Score Differential",
                  value: `${resolvedScore}/100 → ${resolvedDplsScore}/100 · ~${leadRecord.weeklyHoursWasted} hrs/wk leak`,
                  inline: false,
                },
                { name: "🚨 Top Bottlenecks", value: bottlenecksSummary, inline: false },
                {
                  name: "✉️ Automated Email Delivery",
                  value: emailStatus.sent ? "Sent via Resend" : `Pending (${emailStatus.provider})`,
                  inline: true,
                },
              ],
              footer: { text: "Dev Pattern Labs | PatternAudit Engine" },
              timestamp: nowIso,
            },
          ],
        }),
      }).catch((err) => console.error("Discord dispatch error:", err));
    }

    if (process.env.SLACK_WEBHOOK_URL) {
      await fetch(process.env.SLACK_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: `🔥 *New Audit Lead Captured!*\n*Email:* ${email.trim()} (${recipientName})\n*Website:* ${url.trim()}\n*Plan:* ${planLabel}\n*Score:* ${resolvedScore}/100 -> ${resolvedDplsScore}/100\n*Email Sent:* ${emailStatus.sent}\n*Report:* ${shareUrl}`,
        }),
      }).catch((err) => console.error("Slack dispatch error:", err));
    }

    if (process.env.CUSTOM_WEBHOOK_URL) {
      await fetch(process.env.CUSTOM_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(leadRecord),
      }).catch((err) => console.error("Custom webhook dispatch error:", err));
    }

    return NextResponse.json(
      {
        success: true,
        unlocked: true,
        leadId,
        emailSent: emailStatus.sent,
        emailProvider: emailStatus.provider,
        shareUrl,
        message: emailStatus.sent
          ? `Full comparative blueprint & DB schema report emailed to ${email.trim()} and unlocked below.`
          : "Full comparative blueprint unlocked below! You can download the Executive PDF or copy your permanent report link.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Lead capture error:", error);
    return NextResponse.json({ error: "Failed to process lead capture." }, { status: 500 });
  }
}

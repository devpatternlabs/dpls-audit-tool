import {
  BRAND_NAME,
  CALENDLY_URL,
  SITE_NAME,
  SUPPORT_EMAIL,
  WHATSAPP_URL,
} from "@/lib/site";
import type { ComparativeAuditResult, RoadmapPhase, SelectedPlanType } from "@/types/audit";

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildAuditEmailHtml(params: {
  recipientName: string;
  selectedPlan: SelectedPlanType;
  audit: ComparativeAuditResult;
  shareUrl: string;
}): string {
  const { recipientName, selectedPlan, audit, shareUrl } = params;

  let planTitle = "Plan 0: 24–48 Hours Rapid Optimization Sprint (Turbo Turnaround)";
  let planPricing = "$199 fixed · ₹9,999 fixed (24–48 Hour Handover)";
  let roadmap: RoadmapPhase[] = audit.roadmapRapid24_48h || audit.roadmapPlan1;

  if (selectedPlan === "retainer") {
    planTitle = "Plan 2: Dedicated Tech Partner (Monthly Engineering Retainer)";
    planPricing = "$999/mo · ₹49,999/mo";
    roadmap = audit.roadmapPlan2 || audit.roadmapPlan1;
  } else if (selectedPlan === "sprint") {
    planTitle = "Plan 1: 14-Day Performance & Architecture Sprint";
    planPricing = "$599 fixed · ₹29,999 fixed";
    roadmap = audit.roadmapPlan1;
  }

  const bottlenecksHtml = audit.bottlenecks
    .slice(0, 4)
    .map(
      (b) => `
      <tr>
        <td style="padding:12px 14px;border-bottom:1px solid #e2e8f0;">
          <div style="font-size:12px;font-weight:700;color:#b91c1c;text-transform:uppercase;letter-spacing:0.04em;">${escapeHtml(
            b.impact
          )} · ${escapeHtml(b.category)}</div>
          <div style="font-size:15px;font-weight:700;color:#0f172a;margin:4px 0;">${escapeHtml(
            b.title
          )}</div>
          <div style="font-size:13px;color:#475569;margin-bottom:6px;">${escapeHtml(
            b.currentIssue
          )}</div>
          <div style="font-size:13px;color:#047857;font-weight:600;">DPLS Fix: ${escapeHtml(
            b.dplsFix
          )}</div>
        </td>
      </tr>`
    )
    .join("");

  const roadmapHtml = roadmap
    .map(
      (phase) => `
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:14px;margin-bottom:10px;">
        <div style="font-size:11px;font-weight:700;color:#0284c7;text-transform:uppercase;">${escapeHtml(
          phase.days
        )}</div>
        <div style="font-size:15px;font-weight:700;color:#0f172a;margin:2px 0 6px;">${escapeHtml(
          phase.phase
        )} — ${escapeHtml(phase.focus)}</div>
        <ul style="margin:0;padding-left:18px;font-size:13px;color:#334155;line-height:1.5;">
          ${phase.deliverables.map((d) => `<li>${escapeHtml(d)}</li>`).join("")}
        </ul>
      </div>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(audit.domain)} Comparative Audit — ${SITE_NAME}</title>
</head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:24px 12px;">
    <tr>
      <td align="center">
        <table width="640" cellpadding="0" cellspacing="0" style="max-width:640px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #cbd5e1;">
          <!-- Header -->
          <tr>
            <td style="background:#050b16;padding:28px 28px 24px;color:#f8fafc;">
              <div style="font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#38bdf8;">${SITE_NAME} by ${BRAND_NAME}</div>
              <h1 style="margin:8px 0 6px;font-size:24px;line-height:1.25;color:#ffffff;">Technical &amp; Comparative Audit for ${escapeHtml(
                audit.domain
              )}</h1>
              <p style="margin:0;font-size:14px;color:#94a3b8;">Prepared for ${escapeHtml(
                recipientName
              )} · ${escapeHtml(audit.strategy.toUpperCase())} Scan · ${escapeHtml(
                audit.detectedStack.framework
              )}</p>
            </td>
          </tr>

          <!-- Score Comparison -->
          <tr>
            <td style="padding:24px 28px 16px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate;border-spacing:10px 0;">
                <tr>
                  <td width="50%" style="background:#fff1f2;border:1px solid #fecdd3;border-radius:12px;padding:16px;text-align:center;">
                    <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#be123c;">Current Site Score</div>
                    <div style="font-size:36px;font-weight:800;color:#e11d48;margin:4px 0;">${
                      audit.overallScoreCurrent
                    }<span style="font-size:16px;font-weight:600;color:#9f1239;">/100</span></div>
                    <div style="font-size:12px;color:#881337;">LCP ${escapeHtml(
                      audit.coreWebVitals.lcp
                    )} · TBT ${escapeHtml(audit.coreWebVitals.tbt)}</div>
                  </td>
                  <td width="50%" style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;padding:16px;text-align:center;">
                    <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#047857;">After Dev Pattern Labs</div>
                    <div style="font-size:36px;font-weight:800;color:#059669;margin:4px 0;">${
                      audit.overallScoreDpls
                    }<span style="font-size:16px;font-weight:600;color:#065f46;">/100</span></div>
                    <div style="font-size:12px;color:#065f46;">LCP 0.7s · TBT &lt; 35ms · Edge ISR</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Technology-Tailored Highlights -->
          ${
            audit.techPlaybook
              ? `<tr>
            <td style="padding:10px 28px;">
              <div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:12px;padding:16px;">
                <div style="font-size:12px;font-weight:700;color:#0369a1;text-transform:uppercase;">Technology Optimization Playbook: ${escapeHtml(
                  audit.techPlaybook.technology
                )}</div>
                <div style="font-size:14px;color:#0c4a6e;margin:6px 0;font-weight:600;">
                  Turnaround: ${escapeHtml(audit.techPlaybook.turnaroundTimeline)} &bull; Target Score: ${escapeHtml(
                  String(audit.techPlaybook.optimizedScoreProjected)
                )}/100
                </div>
                <div style="font-size:13px;color:#334155;line-height:1.5;">${escapeHtml(
                  audit.techPlaybook.seamlessGuarantee
                )}</div>
              </div>
            </td>
          </tr>`
              : ""
          }

          <!-- Google Crawling & AI Reading -->
          <tr>
            <td style="padding:12px 28px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate;border-spacing:10px 0;">
                <tr>
                  <td width="50%" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px;">
                    <div style="font-size:11px;font-weight:700;color:#047857;text-transform:uppercase;">Google Crawling</div>
                    <div style="font-size:14px;font-weight:700;color:#0f172a;margin:2px 0;">${
                      audit.googleCrawlAudit?.crawlScore || 90
                    }/100 &bull; ${escapeHtml(audit.googleCrawlAudit?.status || "Active")}</div>
                    <div style="font-size:12px;color:#64748b;">${escapeHtml(
                      audit.googleCrawlAudit?.robotsTxtDetails || "Robots & Sitemap active"
                    )}</div>
                  </td>
                  <td width="50%" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px;">
                    <div style="font-size:11px;font-weight:700;color:#7c3aed;text-transform:uppercase;">AI Reading (AEO)</div>
                    <div style="font-size:14px;font-weight:700;color:#0f172a;margin:2px 0;">${
                      audit.aiReadingAudit?.aiScore || 85
                    }/100 &bull; ${escapeHtml(audit.aiReadingAudit?.status || "Ready")}</div>
                    <div style="font-size:12px;color:#64748b;">${escapeHtml(
                      (audit.aiReadingAudit?.schemaTypes || []).slice(0, 3).join(", ") || "Schema JSON-LD graph"
                    )}</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Top Bottlenecks -->
          <tr>
            <td style="padding:12px 28px 16px;">
              <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#be123c;">Identified Bottlenecks</div>
              <h2 style="font-size:16px;font-weight:800;margin:2px 0 10px;color:#0f172a;">Critical Opportunities for Search &amp; Conversion Lift</h2>
              <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;">
                ${bottlenecksHtml}
              </table>
            </td>
          </tr>

          <!-- Selected Plan Roadmap -->
          <tr>
            <td style="padding:4px 28px 20px;">
              <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#059669;">Selected Execution Path</div>
              <h2 style="font-size:16px;font-weight:800;margin:2px 0 4px;color:#0f172a;">${escapeHtml(
                planTitle
              )}</h2>
              <p style="font-size:13px;color:#475569;margin:0 0 12px;">Timeline &amp; Pricing: <strong>${escapeHtml(
                planPricing
              )}</strong></p>
              ${roadmapHtml}
            </td>
          </tr>

          <!-- Actions -->
          <tr>
            <td style="padding:8px 28px 28px;text-align:center;">
              <a href="${escapeHtml(
                shareUrl
              )}" style="display:inline-block;background:#0ea5e9;color:#ffffff;font-weight:700;font-size:14px;text-decoration:none;padding:14px 24px;border-radius:10px;margin:4px;">Open Interactive Report &amp; Code Blueprint</a>
              <a href="${CALENDLY_URL}" style="display:inline-block;background:#059669;color:#ffffff;font-weight:700;font-size:14px;text-decoration:none;padding:14px 24px;border-radius:10px;margin:4px;">Book 30-Min Strategy Call</a>
              <div style="margin-top:14px;font-size:12px;color:#64748b;">
                Prefer WhatsApp? <a href="${WHATSAPP_URL}" style="color:#0284c7;">Message our senior engineer directly</a> &bull; Questions: ${SUPPORT_EMAIL}
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendAuditReportEmail(params: {
  to: string;
  recipientName: string;
  selectedPlan: SelectedPlanType;
  audit: ComparativeAuditResult;
  shareUrl: string;
  phone?: string;
  company?: string;
}): Promise<{ sent: boolean; provider: string; error?: string; messageId?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return {
      sent: false,
      provider: "unconfigured",
      error: "RESEND_API_KEY not configured",
    };
  }

  const from =
    process.env.RESEND_FROM_EMAIL ||
    `${SITE_NAME} by ${BRAND_NAME} <onboarding@resend.dev>`;

  const subject = `[Comparative Audit] ${params.audit.domain}: ${params.audit.overallScoreCurrent}/100 -> ${params.audit.overallScoreDpls}/100 Blueprint Ready`;
  const html = buildAuditEmailHtml(params);

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        reply_to: SUPPORT_EMAIL,
        subject,
        html,
      }),
    });

    const payload = await res.json().catch(() => ({}));

    if (!res.ok) {
      console.error("[Resend] Email delivery failed:", res.status, payload);
      return {
        sent: false,
        provider: "resend",
        error: payload?.message || `HTTP ${res.status}`,
      };
    }

    // Always notify devpatternlabs@gmail.com of the new lead
    const salesEmail = process.env.SALES_NOTIFY_EMAIL || "devpatternlabs@gmail.com";
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [salesEmail],
        subject: `🔥 New Audit Lead (Score: ${params.audit.overallScoreCurrent}/100): ${params.audit.domain} - ${params.selectedPlan.toUpperCase()}`,
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;">
            <div style="font-size: 11px; font-weight: bold; text-transform: uppercase; color: #0284c7; letter-spacing: 0.05em;">Dev Pattern Labs Lead Alert</div>
            <h2 style="color: #0f172a; margin: 4px 0 16px; font-size: 20px;">New Audit Lead Captured (&le; 50% Performance)</h2>
            <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
              <tr><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9; color: #64748b; width: 140px;"><strong>Client Name:</strong></td><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9; color: #0f172a; font-weight: 600;">${escapeHtml(params.recipientName)}</td></tr>
              <tr><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9; color: #64748b;"><strong>Work Email:</strong></td><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9; color: #0284c7;"><a href="mailto:${escapeHtml(params.to)}">${escapeHtml(params.to)}</a></td></tr>
              <tr><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9; color: #64748b;"><strong>WhatsApp / Phone:</strong></td><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9; color: #0f172a;">${escapeHtml(params.phone || "Not provided")}</td></tr>
              <tr><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9; color: #64748b;"><strong>Company / Brand:</strong></td><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9; color: #0f172a;">${escapeHtml(params.company || "N/A")}</td></tr>
              <tr><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9; color: #64748b;"><strong>Website URL:</strong></td><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9; color: #0284c7;"><a href="${escapeHtml(params.audit.url)}">${escapeHtml(params.audit.url)}</a></td></tr>
              <tr><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9; color: #64748b;"><strong>Current PSI Score:</strong></td><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9; color: #e11d48; font-weight: bold;">${params.audit.overallScoreCurrent}/100</td></tr>
              <tr><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9; color: #64748b;"><strong>DPLS Target Score:</strong></td><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9; color: #059669; font-weight: bold;">${params.audit.overallScoreDpls}/100 (90+ Guaranteed)</td></tr>
              <tr><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9; color: #64748b;"><strong>Detected Platform:</strong></td><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9; color: #0f172a;">${escapeHtml(params.audit.detectedStack?.framework || "Custom")}</td></tr>
              <tr><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9; color: #64748b;"><strong>Selected Sprint:</strong></td><td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9; color: #0f172a; font-weight: 600;">${escapeHtml(params.selectedPlan.toUpperCase())}</td></tr>
            </table>
            <div style="margin-top: 20px;">
              <a href="${escapeHtml(params.shareUrl)}" style="display: inline-block; background: #0284c7; color: #ffffff; padding: 12px 20px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 13px;">Open Full Interactive Audit Report &rarr;</a>
            </div>
          </div>
        `,
      }),
    }).catch((err) => console.error("[Resend] Failed to notify devpatternlabs@gmail.com:", err));

    return {
      sent: true,
      provider: "resend",
      messageId: payload?.id,
    };
  } catch (err: any) {
    console.error("[Resend] Request error:", err);
    return {
      sent: false,
      provider: "resend",
      error: err?.message || "Network error",
    };
  }
}

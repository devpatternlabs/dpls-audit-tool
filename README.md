# PatternAudit™ by Dev Pattern Labs
> **Complete Technical Teardown, Bottleneck Diagnosis, and Custom Architecture Roadmap for Modern Web Platforms.**

Built by [Dev Pattern Labs](https://devpatternlabs.com), PatternAudit is a comparative technical audit, workflow leak calculator, custom blueprint generator, and two-plan lead-closing engine for Next.js, React, and modern web applications.

---

## ⚡ Key Capabilities

* **✓ Full Tech, Security & SEO/AEO Audit:** Live Core Web Vitals (`FCP`, `LCP`, `TBT`, `CLS`, `TTFB`), Google PageSpeed Insights v5 integration (`PAGE_SPEED_API_KEY`) with honest live DOM/network fallback, edge security header scoring (`CSP`, `HSTS`, `X-Frame-Options`), `/robots.txt` + `/sitemap.xml` checks, and Schema.org JSON-LD entity detection.
* **✓ Comparative "Before vs. DPLS Engineered" Report:** Contrasts the prospect's measured telemetry side-by-side against Dev Pattern Labs' 99/100 Core Web Vitals and security benchmarks.
* **✓ Interactive Workflow Automation Audit:** Prospects pick manual workflow leaks (lead routing, slow DB queries, billing ops, manual reporting, onboarding, deploys) to calculate weekly hours wasted and recoverable annual ROI.
* **✓ Custom Next.js 15 + Drizzle Architecture Blueprint:** Generates tailored Drizzle PostgreSQL table schemas, Next.js 15 Edge API routes, and optional Gemini AI synthesis (`GEMINI_API_KEY`).
* **✓ Two-Plan Marketing Funnel & Distinct Roadmaps:**
  * **Plan 1 (Simple Approach):** 14-Day Performance Sprint ($1,800 / ₹85,000 fixed).
  * **Plan 2 (Detailed Approach):** Dedicated Tech Partner Retainer ($2,500/mo / ₹1,20,000/mo).
* **✓ Automated Email Delivery + Printable Executive PDF + Zero-404 Share Links:** Emails the formatted HTML comparative report via Resend (`RESEND_API_KEY`), enables clean white-paper PDF export via print styles, and creates shareable `/report/[id]?s=...` links backed by Upstash Redis (`UPSTASH_REDIS_REST_*`) and compressed stateless snapshot tokens.
* **✓ Sales Command Center (`/admin`):** Token-protected dashboard (`ADMIN_ACCESS_KEY`) listing captured leads, status tracking (`New`, `Pitched`, `Booked`, `Closed`), report links, and 1-click tailored Plan 1 / Plan 2 pitch email templates.

---

## 🛠️ Tech Stack

* **Framework:** Next.js 15 (App Router, React 19, TypeScript)
* **Styling & PDF Export:** Tailwind CSS + `@media print` Executive PDF stylesheet
* **Icons & Delight:** Lucide React & Canvas Confetti
* **Auditing & Blueprints:** Live DOM/Headers Inspection + Google PageSpeed Insights v5 REST API + Optional Gemini 2.5 Flash REST API
* **Storage & Messaging ($0 Free-Tier Ready):** Upstash Redis REST + compressed URL snapshots + Resend REST API + Discord/Slack/Custom Webhooks

---

## 🚀 Quick Start (Local Setup)

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables (Optional for local dev, recommended for production):**
   Copy `.env.example` to `.env.local` and add keys as needed:
   ```env
   PAGE_SPEED_API_KEY=""          # Recommended for 1:1 Google Lighthouse scores
   RESEND_API_KEY=""              # Emails full audit report to prospects
   UPSTASH_REDIS_REST_URL=""      # Persistent serverless storage for reports & leads
   UPSTASH_REDIS_REST_TOKEN=""
   GEMINI_API_KEY=""              # Optional AI architectural diagnosis summary
   ADMIN_ACCESS_KEY=""            # Protects /admin sales dashboard in production
   DISCORD_WEBHOOK_URL=""         # Instant Slack/Discord sales pings
   NEXT_PUBLIC_SITE_URL="https://dpls-audit-tool.vercel.app"
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000). Internal sales dashboard is at `/admin`.

---

## 🌐 Deploying to Vercel

1. Push to GitHub (`origin/main`) — Vercel auto-deploys connected repos.
2. Add your free-tier keys in **Vercel Project Settings -> Environment Variables**:
   * `PAGE_SPEED_API_KEY` (Google Cloud Console -> PageSpeed Insights API)
   * `RESEND_API_KEY` (Resend.com free tier)
   * `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN` (Upstash / Vercel Marketplace free Redis)
   * `ADMIN_ACCESS_KEY` (any strong secret string to protect `/admin`)
   * `GEMINI_API_KEY` (optional, Google AI Studio free tier)
   * `DISCORD_WEBHOOK_URL` / `SLACK_WEBHOOK_URL` (optional)
   * `NEXT_PUBLIC_SITE_URL` (`https://dpls-audit-tool.vercel.app` or your custom domain)

---

© Dev Pattern Labs. Engineered with high velocity.

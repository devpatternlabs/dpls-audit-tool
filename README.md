# PatternAudit™ by Dev Pattern Labs
> **Complete Technical Teardown, Google PageSpeed Vitals, Crawling & AI Reading (AEO) Audit, and Rapid 24–48h Optimization Engine.**

Built by [Dev Pattern Labs](https://devpatternlabs.com), PatternAudit is an enterprise-grade comparative audit engine, technology optimization calculator, custom architecture blueprint generator, and lead conversion funnel tailored for Next.js, Python/Django, WordPress, Laravel, PHP, React, and custom modern web applications.

---

## ⚡ Key Capabilities

* **✓ Performance Monitor directly from Google PageSpeed Insights v5:** Live Core Web Vitals (`FCP`, `LCP`, `TBT`, `CLS`, `TTFB`, `Speed Index`), Google PageSpeed Insights REST API integration (`PAGE_SPEED_API_KEY`) with high-fidelity live DOM & network inspection fallback.
* **✓ Google Crawling & Technical Indexing Audit:** Standardized `/robots.txt` validation, dynamic `/sitemap.xml` crawlability check, self-referencing canonical detection, crawl budget protection, and HTTP status code inspection.
* **✓ AI Reading & Answer Engine Optimization (AEO):** Probes Schema.org JSON-LD structured data (Organization, WebSite, FAQPage, Product), `/llms.txt` standard file detection for LLM context ingestion, and AI search bot crawl permissions (`GPTBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`).
* **✓ Multi-Technology Detection & Tailored Optimization Playbooks:**
  * **Next.js (App Router / React 19 RSC):** Zero-JS static shells, streaming SSR, next/image AVIF transcoding, Edge ISR revalidation -> 99/100 PSI.
  * **WordPress / WooCommerce:** *Seamless WordPress Optimization Guarantee*: 0-downtime, zero broken plugins or visual disruption, Redis Object Cache (drops queries from 150+ to < 10), dynamic asset unloading, and Cloudflare/FastCGI edge caching.
  * **Python / Django:** Gunicorn/Uvicorn ASGI concurrency with uvloop, WhiteNoise Brotli compression, template fragment caching, and ORM `select_related()` / `prefetch_related()` N+1 query elimination.
  * **Laravel (PHP):** Laravel Octane with Swoole/RoadRunner in-memory execution (< 5ms boot), config/route/view caching, and Redis model tag invalidation.
  * **React SPA / Vite & Custom HTML/JS:** Edge SSG pre-rendering for search crawlers, code splitting, critical CSS inlining, and Brotli edge distribution.
* **✓ 24–48h Rapid Optimization Sprint & 3-Plan Funnel:**
  * **Plan 0 (Rapid Sprint):** 24–48 Hours Turbo Turnaround ($199 / ₹9,999 fixed) — Sub-second LCP, TBT < 35ms, Google Crawling seal, and AI Reading setup handover.
  * **Plan 1 (Tactical Sprint):** 14-Day Performance Sprint ($599 / ₹29,999 fixed) — Deep architecture refactoring, primary workflow automation, and edge caching.
  * **Plan 2 (Dedicated Partner):** Dedicated Tech Partner Retainer ($999/mo / ₹49,999/mo) — Full database/API re-architecture, weekly conversion sprints, and automated Lighthouse CI guardrails.
* **✓ Automated Free Report Email Delivery + Executive PDF:** Leads submit their work email to receive their complete comparative HTML report via Resend (`RESEND_API_KEY`), export a printable executive PDF, and access zero-404 permanent `/report/[id]?s=...` links.
* **✓ Sales Command Center (`/admin`):** Token-protected dashboard (`ADMIN_ACCESS_KEY`) tracking captured leads, technology profiles, selected plan (24-48h Rapid / Sprint / Retainer), and 1-click tailored pitch email scripts.

---

## 🛠️ Tech Stack

* **Framework:** Next.js 15 (App Router, React 19, TypeScript)
* **Styling & PDF Export:** Tailwind CSS + `@media print` Executive PDF stylesheet
* **Icons & UI:** Lucide React & Canvas Confetti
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
   PAGE_SPEED_API_KEY=""          # Recommended for 1:1 Google PageSpeed API quota
   RESEND_API_KEY=""              # Emails free audit report to prospects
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

4. **Production Build:**
   ```bash
   npm run build
   ```

---

## 🌐 Deploying to Vercel

1. Push to GitHub (`origin/main`) — Vercel auto-deploys connected repos.
2. Add your free-tier keys in **Vercel Project Settings -> Environment Variables**:
   * `PAGE_SPEED_API_KEY` (Google Cloud Console -> PageSpeed Insights API, free)
   * `RESEND_API_KEY` (Resend.com free tier)
   * `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN` (Upstash / Vercel Marketplace free Redis)
   * `ADMIN_ACCESS_KEY` (Secret string to protect `/admin`)
   * `GEMINI_API_KEY` (Optional, Google AI Studio free tier)
   * `DISCORD_WEBHOOK_URL` / `SLACK_WEBHOOK_URL` (Optional)
   * `NEXT_PUBLIC_SITE_URL` (`https://dpls-audit-tool.vercel.app` or your custom domain)

---

© Dev Pattern Labs. Engineered with high velocity.

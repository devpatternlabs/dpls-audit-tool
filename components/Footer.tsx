import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Calendar, ShieldCheck, Mail, MapPin } from "lucide-react";
import { BRAND_NAME, BRAND_WEBSITE, CALENDLY_URL, SUPPORT_EMAIL, WHATSAPP_URL } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white pt-16 pb-12 text-xs text-slate-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <Image
                src="/images/dev-pattern-labs-logo-icon.webp"
                alt="Dev Pattern Labs"
                width={36}
                height={36}
                className="w-9 h-9 object-contain"
              />
              <span className="font-extrabold text-slate-900 text-lg tracking-tight">
                Dev Pattern<span className="text-[#0284c7]"> Labs</span>
              </span>
            </Link>
            <p className="text-slate-600 leading-relaxed text-xs">
              Next-Gen Digital Engineering, Next.js 15 &amp; AI Automation Agency. We build high-velocity web platforms, custom WordPress plugins, and autonomous workflows in 14-day production sprints.
            </p>
            <div className="space-y-1.5 pt-1 text-[11px] font-mono text-slate-500">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                <span>Global Remote Studio &bull; UAE, US, UK, India &amp; Singapore</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                <a href={`mailto:${SUPPORT_EMAIL}`} className="hover:text-blue-600 transition">
                  {SUPPORT_EMAIL}
                </a>
              </div>
            </div>
          </div>

          {/* Digital Engineering Services */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] font-mono">
              Engineering Services
            </h4>
            <ul className="space-y-2 text-xs text-slate-600">
              <li>
                <a
                  href={`${BRAND_WEBSITE}/services/nextjs-development/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-600 transition flex items-center justify-between"
                >
                  <span>Next.js 15 Development</span>
                  <ArrowUpRight className="w-3 h-3 text-slate-400" />
                </a>
              </li>
              <li>
                <a
                  href={`${BRAND_WEBSITE}/services/wordpress-development/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-600 transition flex items-center justify-between"
                >
                  <span>WordPress &amp; WooCommerce</span>
                  <ArrowUpRight className="w-3 h-3 text-slate-400" />
                </a>
              </li>
              <li>
                <a
                  href={`${BRAND_WEBSITE}/services/web-development/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-600 transition flex items-center justify-between"
                >
                  <span>Python Django / Laravel Web Apps</span>
                  <ArrowUpRight className="w-3 h-3 text-slate-400" />
                </a>
              </li>
              <li>
                <a
                  href={`${BRAND_WEBSITE}/services/automation-ai/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-600 transition flex items-center justify-between"
                >
                  <span>AI Workflows &amp; Agent Automations</span>
                  <ArrowUpRight className="w-3 h-3 text-slate-400" />
                </a>
              </li>
              <li>
                <a
                  href={`${BRAND_WEBSITE}/services/seo-optimization/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-600 transition flex items-center justify-between"
                >
                  <span>Technical SEO &amp; AEO (AI Citations)</span>
                  <ArrowUpRight className="w-3 h-3 text-slate-400" />
                </a>
              </li>
            </ul>
          </div>

          {/* DPLS Ecosystem & Tools */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] font-mono">
              DPLS Ecosystem
            </h4>
            <ul className="space-y-2 text-xs text-slate-600">
              <li>
                <Link href="/#audit" className="text-blue-600 font-bold hover:underline">
                  PatternAudit &bull; Official Tool
                </Link>
              </li>
              <li>
                <a
                  href="https://blogs.devpatternlabs.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-600 transition flex items-center justify-between"
                >
                  <span>blogs.devpatternlabs.com</span>
                  <ArrowUpRight className="w-3 h-3 text-slate-400" />
                </a>
              </li>
              <li>
                <a
                  href="https://postsprintai.devpatternlabs.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-600 transition flex items-center justify-between"
                >
                  <span>PostSprint AI</span>
                  <ArrowUpRight className="w-3 h-3 text-slate-400" />
                </a>
              </li>
              <li>
                <a
                  href="https://wordpress.org/plugins/dpls-schema-ai/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-600 transition flex items-center justify-between"
                >
                  <span>DPLS Schema AI Plugin</span>
                  <ArrowUpRight className="w-3 h-3 text-slate-400" />
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/devpatternlabs"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-600 transition flex items-center justify-between"
                >
                  <span>GitHub @devpatternlabs</span>
                  <ArrowUpRight className="w-3 h-3 text-slate-400" />
                </a>
              </li>
            </ul>
          </div>

          {/* Start a Sprint & Contact */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] font-mono">
              Sprint Inquiries
            </h4>
            <p className="text-slate-600 leading-relaxed text-xs">
              Need a direct code review, database re-architecture, or 24–48h rapid performance sprint?
            </p>
            <div className="pt-2 flex flex-col gap-2.5">
              <a
                href={CALENDLY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold hover:bg-slate-50 transition text-xs shadow-xs"
              >
                <Calendar className="w-3.5 h-3.5 text-blue-600" />
                <span>Book 30-Min Strategy Call</span>
              </a>

              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold hover:bg-emerald-100 transition text-xs"
              >
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500 text-[11px]">
          <p>© {new Date().getFullYear()} {BRAND_NAME}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={`${BRAND_WEBSITE}/pricing/`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-600 hover:text-blue-600 font-medium transition"
            >
              Pricing
            </a>
            <span className="text-slate-300">|</span>
            <a
              href={`${BRAND_WEBSITE}/privacy-policy/`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-600 hover:text-blue-600 font-medium transition"
            >
              Privacy Policy
            </a>
            <span className="text-slate-300">|</span>
            <a
              href={`${BRAND_WEBSITE}/terms-of-service/#guarantee`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-600 hover:text-blue-600 font-medium transition"
            >
              Terms &amp; Guarantee
            </a>
            <span className="text-slate-300">|</span>
            <Link href="/admin" className="text-slate-400 hover:text-slate-700 transition">
              Internal Sales Admin
            </Link>
            <span className="text-slate-300">|</span>
            <span className="flex items-center gap-1 text-slate-600 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Written-Scope Benchmark SLA</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

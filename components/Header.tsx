"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Calendar, Menu, X } from "lucide-react";
import { BRAND_WEBSITE, CALENDLY_URL } from "@/lib/site";

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: "Services", href: `${BRAND_WEBSITE}/#services`, external: true },
    { label: "Pricing", href: `${BRAND_WEBSITE}/pricing/`, external: true },
    { label: "Portfolio", href: `${BRAND_WEBSITE}/portfolio/`, external: true },
    { label: "Case Studies", href: `${BRAND_WEBSITE}/case-studies/`, external: true },
    { label: "Blog", href: "https://blogs.devpatternlabs.com", external: true },
  ];

  return (
    <header className="sticky top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-lg border-b border-slate-200/80 shadow-[0_1px_12px_-4px_rgba(15,23,42,0.05)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
        {/* Brand Logo matching devpatternlabs.com */}
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative w-9 h-9 sm:w-10 sm:h-10 flex-shrink-0 rounded-xl bg-slate-50 border border-slate-200/70 p-1 group-hover:scale-105 transition-transform duration-200">
              <Image
                src="/images/dev-pattern-labs-logo-icon.webp"
                alt="Dev Pattern Labs Logo"
                width={40}
                height={40}
                className="w-full h-full object-contain"
                priority
              />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-slate-900 text-base sm:text-lg tracking-tight leading-none">
                  Dev Pattern<span className="text-[#0284c7] italic"> Labs</span>
                </span>
                <span
                  className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10B981] inline-block"
                  title="Q4 14-Day Production Sprints Open"
                />
              </div>
              <span className="text-[10px] font-mono text-slate-500 tracking-wider uppercase font-semibold mt-0.5">
                PatternAudit • Performance Engine
              </span>
            </div>
          </Link>
        </div>

        {/* Center Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1 text-xs font-semibold text-slate-600">
          <Link
            href="/#audit"
            className="px-3 py-1.5 rounded-lg bg-blue-50/80 text-blue-700 font-bold hover:bg-blue-100/70 transition"
          >
            Audit Tool
          </Link>
          {navLinks.map((item, idx) => (
            <a
              key={idx}
              href={item.href}
              target={item.external ? "_blank" : undefined}
              rel={item.external ? "noopener noreferrer" : undefined}
              className="px-3 py-1.5 rounded-lg hover:bg-slate-100/80 hover:text-slate-900 transition flex items-center gap-1"
            >
              <span>{item.label}</span>
              {item.external && <ArrowUpRight className="w-3 h-3 text-slate-400" />}
            </a>
          ))}
        </nav>

        {/* Right CTA Actions matching DPLS */}
        <div className="hidden sm:flex items-center gap-3">
          <a
            href={CALENDLY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition"
          >
            <Calendar className="w-3.5 h-3.5 text-blue-600" />
            <span>Book 30-Min Call</span>
          </a>

          <a
            href={`${BRAND_WEBSITE}/contact/`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white btn-dpls-primary transition shadow-md shadow-blue-500/20"
          >
            <span>Start a Sprint</span>
            <span aria-hidden="true" className="text-sm">→</span>
          </a>
        </div>

        {/* Mobile menu button */}
        <div className="lg:hidden flex items-center gap-2">
          <a
            href={`${BRAND_WEBSITE}/contact/`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-bold text-white btn-dpls-primary px-3 py-1.5 rounded-lg shadow-sm sm:hidden"
          >
            Sprint →
          </a>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-4 space-y-3 shadow-lg">
          <div className="flex flex-col space-y-2 text-sm font-medium text-slate-700">
            <Link
              href="/#audit"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg bg-blue-50 text-blue-700 font-bold"
            >
              Website Audit Tool
            </Link>
            {navLinks.map((item, idx) => (
              <a
                key={idx}
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                className="px-3 py-2 rounded-lg hover:bg-slate-100 flex items-center justify-between"
              >
                <span>{item.label}</span>
                {item.external && <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />}
              </a>
            ))}
            <div className="pt-2 flex flex-col gap-2">
              <a
                href={CALENDLY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full text-center py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs"
              >
                Book 30-Min Architecture Call
              </a>
              <a
                href={`${BRAND_WEBSITE}/contact/`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full text-center py-2.5 rounded-xl btn-dpls-primary text-white font-bold text-xs"
              >
                Start a 14-Day Sprint →
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

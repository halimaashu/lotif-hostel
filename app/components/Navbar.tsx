"use client";

import { useState } from "react";
import Link from "next/link";
import { Bars, Handset, House, Xmark } from "@gravity-ui/icons";
import { copy } from "@/app/content/copy";
import { useLanguage } from "@/app/context/LanguageContext";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { language, setLanguage } = useLanguage();
  const t = copy[language];

  return (
    <header className="sticky top-0 z-40 border-b border-black/10 bg-white/85 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-4 md:px-8">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
            <House width={20} height={20} />
          </span>
          <span className="leading-tight">
            <span className="block text-[15px] font-semibold text-slate-900">
              {t.brand.name}{" "}
              <span className="font-normal text-emerald-700">{t.brand.branch}</span>
            </span>
            <span className="block text-[10px] font-medium tracking-[0.18em] text-slate-500">
              {t.brand.sub}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {t.navbar.links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <div
            role="group"
            aria-label={t.navbar.langAria}
            className="inline-flex items-center rounded-full border border-black/10 bg-slate-100/80 p-0.5 text-xs font-semibold"
          >
            <button
              type="button"
              onClick={() => setLanguage("bn")}
              aria-pressed={language === "bn"}
              className={`rounded-full px-2.5 py-1 transition ${
                language === "bn"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              বাং
            </button>
            <button
              type="button"
              onClick={() => setLanguage("en")}
              aria-pressed={language === "en"}
              className={`rounded-full px-2.5 py-1 transition ${
                language === "en"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              EN
            </button>
          </div>

          <Link
            href="/#contact"
            className="hidden items-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 sm:flex"
          >
            <Handset width={16} height={16} />
            {t.navbar.contactCta}
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={t.navbar.menuAria}
            aria-expanded={open}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-black/10 text-slate-800 lg:hidden"
          >
            {open ? <Xmark width={22} height={22} /> : <Bars width={22} height={22} />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          className="border-t border-black/10 bg-white px-4 py-3 lg:hidden"
          aria-label="Mobile navigation"
        >
          {t.navbar.links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block rounded-xl px-3 py-3 text-base font-medium text-slate-800 transition hover:bg-emerald-50 hover:text-emerald-700"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/students?add=1"
            onClick={() => setOpen(false)}
            className="mt-2 block rounded-xl bg-emerald-600 px-3 py-3 text-center text-sm font-semibold text-white"
          >
            {t.navbar.registerCta}
          </Link>
        </nav>
      )}
    </header>
  );
}

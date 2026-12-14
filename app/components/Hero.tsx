"use client";

import Link from "next/link";
import { ArrowRight, Persons } from "@gravity-ui/icons";
import { copy } from "@/app/content/copy";
import { useLanguage } from "@/app/context/LanguageContext";

export default function Hero() {
  const { language } = useLanguage();
  const h = copy[language].hero;

  return (
    <section
      id="home"
      className="relative isolate overflow-hidden bg-emerald-950 text-white"
    >
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800" />
      <div className="absolute -left-24 top-10 -z-10 h-72 w-72 rounded-full bg-emerald-400/20 blur-3xl" />
      <div className="absolute -bottom-24 right-0 -z-10 h-80 w-80 rounded-full bg-lime-300/15 blur-3xl" />

      <div className="mx-auto grid max-w-[1280px] items-center gap-12 px-4 py-20 md:px-8 md:py-28 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium tracking-wide backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
            {h.eyebrow}
          </span>

          <h1 className="mt-6 text-4xl font-semibold leading-[1.15] sm:text-5xl lg:text-6xl">
            <span className="block">{h.titleLine1}</span>
            <span className="block text-emerald-300">{h.titleLine2}</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-emerald-50/85 sm:text-lg">
            {h.intro}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/students"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-7 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-50"
            >
              {h.primary}
              <ArrowRight width={17} height={17} />
            </Link>
            <Link
              href="/students?add=1"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/30 px-7 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              {h.secondary}
              <span aria-hidden>↗</span>
            </Link>
          </div>

          <div className="mt-10 flex items-center gap-3">
            <div className="flex -space-x-2">
              {(language === "bn" ? ["ল", "আ", "স"] : ["L", "A", "S"]).map((c) => (
                <span
                  key={c}
                  className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-emerald-900 bg-emerald-200 text-sm font-semibold text-emerald-900"
                >
                  {c}
                </span>
              ))}
            </div>
            <p className="text-sm font-medium text-emerald-50/90">{h.trust}</p>
          </div>
        </div>

        {/* Right: info card */}
        <div className="relative mx-auto w-full max-w-md lg:ml-auto">
          <div className="rounded-3xl border border-white/20 bg-white/10 p-6 shadow-2xl backdrop-blur-md">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-200">
              {h.cardTitle}
            </p>

            <ul className="mt-4 divide-y divide-white/15">
              {h.cardItems.map((item) => (
                <li key={item.label} className="flex items-center justify-between py-4">
                  <span className="text-lg font-medium">{item.label}</span>
                  <span className="num rounded-full bg-white/15 px-3 py-1 text-sm">
                    {item.value}
                  </span>
                </li>
              ))}
            </ul>

            <Link
              href="/students"
              className="mt-2 flex items-center gap-3 rounded-2xl bg-emerald-950/60 p-4 text-sm text-emerald-50/95 transition hover:bg-emerald-950/80"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-400/20 text-emerald-200">
                <Persons width={18} height={18} />
              </span>
              <span>{h.cardNote}</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

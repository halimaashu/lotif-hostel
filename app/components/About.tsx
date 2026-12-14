"use client";

import { copy } from "@/app/content/copy";
import { useLanguage } from "@/app/context/LanguageContext";

export default function About() {
  const { language } = useLanguage();
  const t = copy[language].about;

  return (
    <section id="about" className="mx-auto max-w-[1280px] scroll-mt-20 px-4 py-20 md:px-8">
      <div className="grid gap-10 lg:grid-cols-2 lg:items-end">
        <div>
          <span className="num text-xs font-semibold tracking-[0.2em] text-emerald-700">
            {t.index}
          </span>
          <h2 className="mt-4 text-3xl font-semibold leading-tight text-slate-900 sm:text-4xl lg:text-5xl">
            {t.line1}
            <br />
            <span className="text-emerald-600">{t.line2}</span>
          </h2>
        </div>
        <p className="text-base leading-relaxed text-slate-600 sm:text-lg">{t.body}</p>
      </div>

      <div className="mt-12 grid gap-4 sm:grid-cols-3">
        {t.values.map((value, i) => (
          <div
            key={value}
            className="flex items-center justify-between rounded-2xl border border-black/10 bg-white p-5 transition hover:border-emerald-500 hover:bg-emerald-50/50"
          >
            <div className="flex items-center gap-4">
              <span className="num text-sm font-semibold text-emerald-600">0{i + 1}</span>
              <span className="font-medium text-slate-800">{value}</span>
            </div>
            <span className="text-slate-400" aria-hidden>
              ↗
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

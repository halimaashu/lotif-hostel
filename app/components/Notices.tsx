"use client";

import { copy } from "@/app/content/copy";
import { useLanguage } from "@/app/context/LanguageContext";

export default function Notices() {
  const { language } = useLanguage();
  const n = copy[language].notices;

  return (
    <section id="notices" className="mx-auto max-w-[1280px] scroll-mt-20 px-4 py-20 md:px-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <span className="num text-xs font-semibold tracking-[0.2em] text-emerald-700">
            {n.index}
          </span>
          <h2 className="mt-3 text-3xl font-semibold leading-tight text-slate-900 sm:text-4xl lg:text-5xl">
            {n.titleLine1} <span className="text-emerald-600">{n.titleLine2}</span>
          </h2>
        </div>
        <p className="max-w-md text-base leading-relaxed text-slate-600">{n.subtitle}</p>
      </div>

      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {n.items.map((item) => {
          const badgeClass =
            item.tone === "important"
              ? "bg-amber-100 text-amber-900"
              : item.tone === "update"
                ? "bg-emerald-100 text-emerald-800"
                : "bg-slate-100 text-slate-700";

          return (
            <article
              key={item.title}
              className="flex gap-4 rounded-3xl border border-black/10 bg-white p-5 transition hover:border-emerald-500/50 hover:shadow-sm"
            >
              <div className="num flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800">
                <span className="text-lg font-bold leading-none">{item.date}</span>
                <span className="mt-1 text-[10px] font-semibold uppercase">{item.month}</span>
              </div>

              <div className="min-w-0">
                <span
                  className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badgeClass}`}
                >
                  {item.tag}
                </span>
                <h3 className="mt-2 text-base font-semibold leading-snug text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

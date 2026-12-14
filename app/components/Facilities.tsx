"use client";

import { BookOpen, Cup, Globe, ShieldCheck } from "@gravity-ui/icons";
import { copy } from "@/app/content/copy";
import { useLanguage } from "@/app/context/LanguageContext";

const ICONS = [Globe, ShieldCheck, Cup, BookOpen];

export default function Facilities() {
  const { language } = useLanguage();
  const f = copy[language].facilities;

  return (
    <section
      id="facilities"
      className="scroll-mt-20 border-y border-black/5 bg-slate-50/80 px-4 py-20 md:px-8"
    >
      <div className="mx-auto max-w-[1280px]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="num text-xs font-semibold tracking-[0.2em] text-emerald-700">
              {f.index}
            </span>
            <h2 className="mt-3 text-3xl font-semibold leading-tight text-slate-900 sm:text-4xl lg:text-5xl">
              {f.titleLine1}
              <br />
              <span className="text-emerald-600">{f.titleLine2}</span>
            </h2>
          </div>
          <p className="max-w-md text-base leading-relaxed text-slate-600">{f.subtitle}</p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {f.items.map((item, idx) => {
            const Icon = ICONS[idx] ?? Globe;
            return (
              <div
                key={item.number}
                className="group relative flex flex-col justify-between rounded-3xl border border-black/10 bg-white p-6 transition hover:-translate-y-1 hover:border-emerald-500/60 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 transition group-hover:bg-emerald-600 group-hover:text-white">
                      <Icon width={20} height={20} />
                    </span>
                    <span className="num text-xs font-semibold tracking-wider text-slate-400">
                      {item.number}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

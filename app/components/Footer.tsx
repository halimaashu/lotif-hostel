"use client";

import Link from "next/link";
import { ArrowRight, Handset, House } from "@gravity-ui/icons";
import { copy } from "@/app/content/copy";
import { useLanguage } from "@/app/context/LanguageContext";

export default function Footer() {
  const { language } = useLanguage();
  const t = copy[language];
  const f = t.footer;

  return (
    <footer id="contact" className="bg-emerald-950 text-emerald-50">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-4 py-14 md:px-8 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Link href="/" className="flex items-center gap-3" aria-label={t.brand.sub}>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <House width={20} height={20} />
            </span>
            <span className="leading-tight">
              <span className="block text-base font-semibold">
                {t.brand.name}{" "}
                <span className="font-normal text-emerald-300">{t.brand.branch}</span>
              </span>
              <span className="block text-[10px] font-medium tracking-[0.18em] text-emerald-300/80">
                {t.brand.sub}
              </span>
            </span>
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-emerald-100/80">{f.note}</p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">
            {f.linksTitle}
          </h3>
          <ul className="mt-5 space-y-3">
            {f.links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-emerald-100/85 transition hover:text-white"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">
            {f.contactTitle}
          </h3>
          <ul className="mt-5 space-y-3 text-sm">
            <li>
              <a
                href={f.phoneHref}
                className="num inline-flex items-center gap-2 text-emerald-100/85 transition hover:text-white"
              >
                <Handset width={16} height={16} />
                {f.phone}
              </a>
            </li>
            <li className="text-emerald-100/85">{f.address}</li>
            <li>
              <a
                href={f.mapHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-emerald-300 transition hover:text-white"
              >
                {f.mapLabel}
                <ArrowRight width={14} height={14} />
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-emerald-100/70 sm:flex-row md:px-8">
          <span className="num">
            © {new Date().getFullYear()} {t.brand.sub}. {f.copyright}
          </span>
          <span>
            {f.madeWith} <b className="text-emerald-300">♥</b>
          </span>
        </div>
      </div>
    </footer>
  );
}

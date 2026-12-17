"use client";

import Link from "next/link";
import { ArrowRight, Handset } from "@gravity-ui/icons";
import { copy } from "@/app/content/copy";
import { useLanguage } from "@/app/context/LanguageContext";
import { useSession } from "@/app/lib/auth-client";

export default function Footer() {
  const { language } = useLanguage();
  const { data: session } = useSession();
  const t = copy[language];
  const f = t.footer;

  const isAdmin = (session?.user as { role?: string } | undefined)?.role === "admin";
  const visibleLinks = f.links.filter((link) => isAdmin || link.href !== "/students");

  return (
    <footer id="contact" className="bg-[#111342] text-slate-100">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-4 py-14 md:px-8 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Link href="/" className="flex items-center gap-3" aria-label={t.brand.sub}>
            <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-0.5 shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.jpeg"
                alt={t.brand.sub}
                className="h-full w-full rounded-full object-contain"
              />
            </span>
            <span className="leading-tight">
              <span className="block text-base font-semibold text-white">
                {t.brand.name}{" "}
                <span className="font-normal text-sky-300">{t.brand.branch}</span>
              </span>
              <span className="block text-[10px] font-medium tracking-[0.18em] text-slate-300">
                {t.brand.sub}
              </span>
            </span>
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-300">{f.note}</p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-300">
            {f.linksTitle}
          </h3>
          <ul className="mt-5 space-y-3">
            {visibleLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-slate-300 transition hover:text-white"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-300">
            {f.contactTitle}
          </h3>
          <ul className="mt-5 space-y-3 text-sm">
            <li>
              <a
                href={f.phoneHref}
                className="num inline-flex items-center gap-2 text-slate-300 transition hover:text-white"
              >
                <Handset width={16} height={16} />
                {f.phone}
              </a>
            </li>
            <li className="text-slate-300">{f.address}</li>
            <li>
              <a
                href={f.mapHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-[#ff6b8b] transition hover:text-white"
              >
                {f.mapLabel}
                <ArrowRight width={14} height={14} />
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-slate-300/80 sm:flex-row md:px-8">
          <span className="num">
            © {new Date().getFullYear()} {t.brand.sub}. {f.copyright}
          </span>
          <span>
            {f.madeWith} <b className="text-[#d01f4b]">♥</b>
          </span>
        </div>
      </div>
    </footer>
  );
}

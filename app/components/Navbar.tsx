"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bars, Person, ShieldCheck, Xmark } from "@gravity-ui/icons";
import { copy } from "@/app/content/copy";
import { useLanguage } from "@/app/context/LanguageContext";
import { signOut, useSession } from "@/app/lib/auth-client";
import { devError, devLog } from "@/app/lib/devLogger";

export default function Navbar() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const { language, setLanguage } = useLanguage();
  const { data: session, isPending } = useSession();
  const t = copy[language];

  const user = session?.user as
    | { id?: string; name?: string; email?: string; role?: string }
    | undefined;
  const role = user?.role ?? "student";
  const isAdmin = role === "admin";

  const visibleLinks = t.navbar.links.filter((link) => isAdmin || link.href !== "/students");

  async function handleLogout() {
    setSigningOut(true);
    try {
      devLog("Logout requested", { userId: user?.id, role });
      await signOut();
      setOpen(false);
      router.push("/");
      router.refresh();
    } catch (err) {
      devError("Logout failed", err);
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-4 md:px-8">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-0.5 ring-1 ring-[#23257A]/20 shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.jpeg"
              alt={t.brand.sub}
              className="h-full w-full rounded-full object-contain"
            />
          </span>
          <span className="leading-tight">
            <span className="block text-[15px] font-semibold text-slate-900">
              {t.brand.name}{" "}
              <span className="font-medium text-[#23257A]">{t.brand.branch}</span>
            </span>
            <span className="block text-[10px] font-medium tracking-[0.18em] text-slate-500">
              {t.brand.sub}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {visibleLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-[#EEF0FB] hover:text-[#23257A]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {/* Bilingual Switcher */}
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
                  ? "bg-[#23257A] text-white shadow-sm"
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
                  ? "bg-[#23257A] text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              EN
            </button>
          </div>

          {/* Auth controls (Desktop) */}
          {!isPending &&
            (user ? (
              <div className="hidden items-center gap-2 sm:flex">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                    isAdmin
                      ? "border-[#d01f4b]/25 bg-rose-50 text-[#d01f4b]"
                      : "border-[#23257A]/20 bg-[#EEF0FB] text-[#23257A]"
                  }`}
                >
                  {isAdmin ? <ShieldCheck width={13} height={13} /> : <Person width={13} height={13} />}
                  <span className="max-w-[90px] truncate">{user.name || user.email}</span>
                  <span className="rounded-full bg-white/80 px-1.5 py-0.5 text-[10px] uppercase">
                    {isAdmin ? t.navbar.roleAdmin : t.navbar.roleStudent}
                  </span>
                </span>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={signingOut}
                  className="rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                >
                  {t.navbar.logoutCta}
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="hidden items-center gap-1.5 rounded-full bg-[#23257A] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#191B5C] sm:inline-flex"
              >
                <Person width={14} height={14} />
                {t.navbar.loginCta}
              </Link>
            ))}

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
          {visibleLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block rounded-xl px-3 py-3 text-base font-medium text-slate-800 transition hover:bg-[#EEF0FB] hover:text-[#23257A]"
            >
              {link.label}
            </Link>
          ))}

          {isAdmin && (
            <Link
              href="/students?add=1"
              onClick={() => setOpen(false)}
              className="mt-2 block rounded-xl bg-[#EEF0FB] px-3 py-3 text-center text-sm font-semibold text-[#23257A]"
            >
              {t.navbar.registerCta}
            </Link>
          )}

          {!isPending &&
            (user ? (
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <span className="truncate text-xs font-semibold text-slate-700">
                  {user.name || user.email} ({isAdmin ? t.navbar.roleAdmin : t.navbar.roleStudent})
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={signingOut}
                  className="rounded-full border border-red-200 bg-red-50 px-4 py-1.5 text-xs font-semibold text-red-700"
                >
                  {t.navbar.logoutCta}
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="mt-2 block rounded-xl bg-[#23257A] px-3 py-3 text-center text-sm font-semibold text-white"
              >
                {t.navbar.loginCta}
              </Link>
            ))}
        </nav>
      )}
    </header>
  );
}

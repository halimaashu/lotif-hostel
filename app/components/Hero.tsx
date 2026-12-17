"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "@gravity-ui/icons";
import { copy } from "@/app/content/copy";
import { useLanguage } from "@/app/context/LanguageContext";
import { useSession } from "@/app/lib/auth-client";

const SLIDE_INTERVAL_MS = 5000;

export default function Hero() {
  const { language } = useLanguage();
  const { data: session } = useSession();
  const h = copy[language].hero;
  const navLinks = copy[language].navbar.links;
  const slides = h.slides;

  const role = (session?.user as { role?: string } | undefined)?.role;
  const isAdmin = role === "admin";

  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  const current = slides[activeIndex] ?? slides[0];

  function goPrev() {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }

  function goNext() {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  }

  function handleTouchStart(e: React.TouchEvent<HTMLElement>) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(e: React.TouchEvent<HTMLElement>) {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(diff) < 40) return;
    if (diff > 0) goNext();
    else goPrev();
  }

  return (
    <section
      id="home"
      aria-roledescription="carousel"
      aria-label={h.eyebrow}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative isolate flex flex-col justify-between overflow-hidden bg-[#111342] text-white lg:min-h-[640px]"
    >
      {/* Desktop: Full-bleed Widescreen Illustrated Slides */}
      <div className="pointer-events-none absolute inset-0 -z-20 hidden lg:block">
        {slides.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <div
              key={slide.image}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
                isActive ? "opacity-100" : "opacity-0"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={slide.image}
                alt={slide.alt}
                className={`h-full w-full object-cover object-[70%_center] transition-transform duration-[5000ms] ease-out ${
                  isActive ? "scale-100" : "scale-105"
                }`}
              />
            </div>
          );
        })}
      </div>

      {/* Desktop: Deep Logo-Navy Scrim */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 hidden lg:block"
        style={{
          background:
            "linear-gradient(95deg, rgba(17,19,66,0.94) 0%, rgba(17,19,66,0.80) 40%, rgba(17,19,66,0.34) 70%, rgba(17,19,66,0.14) 100%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 hidden h-40 lg:block"
        style={{
          background:
            "linear-gradient(0deg, rgba(12,14,51,0.92) 0%, rgba(12,14,51,0.45) 55%, transparent 100%)",
        }}
      />

      {/* Mobile & Tablet (< lg): Framed 16:9 Carousel Stage */}
      <div className="mx-auto w-full max-w-[1280px] px-4 pt-5 md:px-8 lg:hidden">
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-white/15 bg-[#0c0e33] shadow-xl">
          {slides.map((slide, idx) => {
            const isActive = idx === activeIndex;
            return (
              <div
                key={slide.image}
                aria-hidden={!isActive}
                className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                  isActive ? "opacity-100" : "opacity-0"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={slide.image}
                  alt={slide.alt}
                  className="h-full w-full object-cover object-center"
                />
              </div>
            );
          })}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#111342]/80 to-transparent" />
          <span className="num absolute bottom-3 left-3 rounded-lg bg-[#d01f4b] px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
            {current.chapter}
          </span>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto flex w-full max-w-[1280px] flex-1 items-center px-4 pb-8 pt-7 md:px-8 lg:pb-10 lg:pt-20">
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-0.5 shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.jpeg"
                alt="Dhaka Polytechnic Institute Logo"
                className="h-full w-full rounded-full object-contain"
              />
            </span>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-sky-200">
              {h.eyebrow}
            </p>
          </div>

          <h1 className="mt-5 text-3xl font-semibold leading-[1.16] tracking-tight text-white sm:text-5xl lg:text-[54px]">
            <span className="block">{current.titleLine1}</span>
            <span className="mt-1 block text-[#ff6b8b]">{current.titleLine2}</span>
          </h1>

          <p className="mt-4 max-w-lg text-sm leading-relaxed text-indigo-100/90 sm:text-base lg:text-[17px]">
            {current.caption}
          </p>

          {/* Actions */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            {isAdmin ? (
              <>
                <Link
                  href="/students"
                  className="inline-flex h-12 items-center justify-center gap-2.5 rounded-xl bg-[#d01f4b] px-6 text-sm font-bold text-white shadow-sm transition hover:bg-[#b5193f]"
                >
                  {h.primary}
                  <ArrowRight width={16} height={16} />
                </Link>
                <Link
                  href="/students?add=1"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-sm transition hover:border-white/60 hover:bg-white/20"
                >
                  {h.secondaryAddStudent}
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/#facilities"
                  className="inline-flex h-12 items-center justify-center gap-2.5 rounded-xl bg-[#d01f4b] px-6 text-sm font-bold text-white shadow-sm transition hover:bg-[#b5193f]"
                >
                  {h.secondaryFacilities}
                  <ArrowRight width={16} height={16} />
                </Link>
                <Link
                  href="/#notices"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-sm transition hover:border-white/60 hover:bg-white/20"
                >
                  {navLinks[3]?.label ?? "Notices"}
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Story Rail & Controls */}
      <div className="border-t border-white/15 bg-[#0c0e33]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-3 px-4 py-3.5 md:flex-row md:items-center md:justify-between md:px-8">
          <div className="flex items-center justify-between gap-3 md:justify-start">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {slides.map((slide, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={slide.chapter}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-current={isActive ? "true" : undefined}
                    className={`num relative rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      isActive
                        ? "bg-white/15 text-white"
                        : "text-indigo-200/80 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {slide.chapter}
                    {isActive && (
                      <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-[#d01f4b]" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={goPrev}
                aria-label={h.prevSlide}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-200 transition hover:bg-white/15 hover:text-white"
              >
                <ChevronLeft width={15} height={15} />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label={h.nextSlide}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-200 transition hover:bg-white/15 hover:text-white"
              >
                <ChevronRight width={15} height={15} />
              </button>
            </div>
          </div>

          <p className="num text-xs text-indigo-100/85">
            <span className="font-semibold text-sky-300">{h.floorStripLabel}:</span>{" "}
            {h.floorStripValue}
          </p>
        </div>
      </div>
    </section>
  );
}

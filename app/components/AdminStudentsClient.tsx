"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight } from "@gravity-ui/icons";
import AddStudentForm from "@/app/components/AddStudentForm";
import StudentDirectory from "@/app/components/StudentDirectory";
import { copy } from "@/app/content/copy";
import { useLanguage } from "@/app/context/LanguageContext";

export default function AdminStudentsClient() {
  const searchParams = useSearchParams();
  const { language } = useLanguage();
  const t = copy[language];

  const [refreshKey, setRefreshKey] = useState(0);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (searchParams.get("add") === "1") {
      setShowForm(true);
    }
  }, [searchParams]);

  return (
    <main>
      <div className="border-b border-black/5 bg-[#111342] px-4 py-10 text-white md:px-8">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="hidden h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-0.5 shadow-sm sm:flex">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.jpeg"
                alt={t.brand.sub}
                className="h-full w-full rounded-full object-contain"
              />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-300">
                {t.brand.sub} • ADMIN
              </p>
              <h1 className="mt-1 text-2xl font-semibold sm:text-3xl">
                {t.directory.titleBefore}
                <span className="text-[#ff6b8b]">{t.directory.titleEmphasis}</span>
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setShowForm((s) => !s)}
              className="inline-flex items-center gap-2 rounded-full bg-[#d01f4b] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#b5193f]"
            >
              {showForm
                ? language === "bn"
                  ? "ফর্ম বন্ধ করুন"
                  : "Close Form"
                : t.navbar.registerCta}
              <ArrowRight width={14} height={14} />
            </button>
            <Link
              href="/"
              className="inline-flex items-center rounded-full border border-white/25 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10"
            >
              {t.navbar.links[0].label}
            </Link>
          </div>
        </div>
      </div>

      {showForm && <AddStudentForm onStudentCreated={() => setRefreshKey((k) => k + 1)} />}

      <StudentDirectory
        refreshTrigger={refreshKey}
        onDataMutated={() => setRefreshKey((k) => k + 1)}
        syncUrl
      />
    </main>
  );
}

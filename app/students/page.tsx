"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight } from "@gravity-ui/icons";
import AddStudentForm from "@/app/components/AddStudentForm";
import Footer from "@/app/components/Footer";
import Navbar from "@/app/components/Navbar";
import StudentDirectory from "@/app/components/StudentDirectory";
import { copy } from "@/app/content/copy";
import { useLanguage } from "@/app/context/LanguageContext";

function StudentsWorkspace() {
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
      {/* Top Banner */}
      <div className="border-b border-black/5 bg-emerald-950 px-4 py-10 text-white md:px-8">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">
              {t.brand.sub}
            </p>
            <h1 className="mt-2 text-2xl font-semibold sm:text-3xl">
              {t.directory.titleBefore}
              <span className="text-emerald-300">{t.directory.titleEmphasis}</span>
            </h1>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setShowForm((s) => !s)}
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-emerald-950 transition hover:bg-emerald-50"
            >
              {showForm ? (language === "bn" ? "ফর্ম বন্ধ করুন" : "Close Form") : t.navbar.registerCta}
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

      <StudentDirectory refreshTrigger={refreshKey} syncUrl />
    </main>
  );
}

export default function StudentsPage() {
  return (
    <div className="min-h-screen bg-slate-50/40 text-slate-900">
      <Navbar />
      <Suspense
        fallback={
          <div className="mx-auto max-w-[1280px] px-4 py-16 text-center text-sm text-slate-500">
            Loading...
          </div>
        }
      >
        <StudentsWorkspace />
      </Suspense>
      <Footer />
    </div>
  );
}

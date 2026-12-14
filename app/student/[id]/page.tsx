"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRotateRight,
  Handset,
  House,
  Persons,
  ShieldCheck,
} from "@gravity-ui/icons";
import Footer from "@/app/components/Footer";
import Navbar from "@/app/components/Navbar";
import { copy } from "@/app/content/copy";
import { useLanguage } from "@/app/context/LanguageContext";
import {
  formatFloorLabel,
  getDepartmentLabel,
  getInitials,
  getLocationLabel,
  getRollTypeLabel,
  getSemesterLabel,
} from "@/app/lib/hostelConfig";
import { getStudentWithRoommates, type Student } from "@/app/services/studentsApi";

function StudentDetailContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const { language } = useLanguage();
  const t = copy[language];
  const d = t.studentDetail;

  const studentId = params?.id ?? "";
  const hints = useMemo(
    () => ({
      locationType: searchParams.get("locationType") ?? undefined,
      floor: searchParams.get("floor") ?? undefined,
      room: searchParams.get("room") ?? undefined,
    }),
    [searchParams],
  );

  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const fetchProfile = useCallback(
    async (signal?: AbortSignal) => {
      if (!studentId) return;
      setLoading(true);
      setError(null);
      try {
        const res = await getStudentWithRoommates(studentId, hints, signal);
        setStudent(res.student);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : d.errorTitle);
      } finally {
        setLoading(false);
      }
    },
    [studentId, hints, d.errorTitle],
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchProfile(controller.signal);
    return () => controller.abort();
  }, [fetchProfile, reloadTick]);

  return (
    <main className="mx-auto w-full max-w-[960px] px-4 py-10 md:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/students"
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-500 hover:text-emerald-700"
        >
          <ArrowLeft width={14} height={14} />
          {d.backToList}
        </Link>

        {student && (
          <Link
            href={`/room/${encodeURIComponent(student.room)}`}
            className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
          >
            <Persons width={14} height={14} />
            {d.backToRoom} (<span className="num">{student.room}</span>)
          </Link>
        )}
      </div>

      {loading ? (
        <div className="rounded-3xl border border-black/10 bg-white p-10 text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-600" />
          <p className="mt-4 text-sm font-medium text-emerald-700">{d.loading}</p>
        </div>
      ) : error ? (
        <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-red-900">
          <h1 className="text-lg font-semibold">{d.errorTitle}</h1>
          <p className="mt-1 text-sm text-red-700">{error}</p>
          <button
            type="button"
            onClick={() => setReloadTick((n) => n + 1)}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-2 text-xs font-semibold text-white hover:bg-red-700"
          >
            <ArrowRotateRight width={14} height={14} />
            {t.directory.retry}
          </button>
        </div>
      ) : !student ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <h1 className="text-xl font-semibold text-slate-900">{d.notFoundTitle}</h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">{d.notFoundBody}</p>
          <Link
            href="/students"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <ArrowLeft width={14} height={14} />
            {d.backToList}
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Student Header Card */}
          <section className="overflow-hidden rounded-3xl border border-emerald-900/15 bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 text-white shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/25 text-emerald-200">
                  <House width={18} height={18} />
                </span>
                <div>
                  <p className="text-sm font-semibold">
                    {t.brand.name}{" "}
                    <span className="font-normal text-emerald-300">{t.brand.branch}</span>
                  </p>
                  <p className="text-[10px] tracking-[0.18em] text-emerald-200/80">
                    {t.brand.sub}
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-semibold text-emerald-200">
                <ShieldCheck width={14} height={14} />
                {d.badge}
              </span>
            </div>

            <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
              {student.photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={student.photoUrl}
                  alt={student.name}
                  className="h-24 w-24 shrink-0 rounded-3xl object-cover ring-4 ring-white/20"
                />
              ) : (
                <span className="num flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl bg-white/15 text-3xl font-bold text-white ring-4 ring-white/20">
                  {getInitials(student.name) || "?"}
                </span>
              )}

              <div className="min-w-0">
                <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {student.name}
                </h1>
                <p className="mt-1 text-sm font-medium text-emerald-200">
                  {getDepartmentLabel(student.department, language)}
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="num rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                    {getLocationLabel(student.locationType, language)} •{" "}
                    {formatFloorLabel(student.floor, language)} • {d.fields.room}: {student.room}
                  </span>
                  <span className="num rounded-full bg-black/25 px-3 py-1 text-xs font-medium text-emerald-100">
                    {getRollTypeLabel(student.rollType, language)}: {student.rollNumber}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Details Grid */}
          <div className="grid gap-6 md:grid-cols-2">
            <section className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm">
              <h2 className="text-base font-semibold text-slate-900">{d.personalTitle}</h2>
              <dl className="mt-4 divide-y divide-slate-100 text-sm">
                <DetailRow
                  label={d.fields.department}
                  value={getDepartmentLabel(student.department, language)}
                />
                <DetailRow
                  label={d.fields.semester}
                  value={getSemesterLabel(student.semester, language)}
                />
                <DetailRow label={d.fields.session} value={student.session} isNum />
                <DetailRow
                  label={getRollTypeLabel(student.rollType, language)}
                  value={student.rollNumber}
                  isNum
                />
                <DetailRow
                  label={d.fields.location}
                  value={`${getLocationLabel(student.locationType, language)}, ${formatFloorLabel(
                    student.floor,
                    language,
                  )}`}
                />
                <DetailRow label={d.fields.room} value={student.room} isNum />
                <div className="flex items-center justify-between gap-3 py-3">
                  <dt className="text-slate-500">{d.fields.mobile}</dt>
                  <dd>
                    <a
                      href={`tel:${student.mobile}`}
                      className="num inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-800 transition hover:bg-emerald-100"
                    >
                      <Handset width={13} height={13} />
                      {student.mobile}
                    </a>
                  </dd>
                </div>
              </dl>
            </section>

            <section className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm">
              <h2 className="text-base font-semibold text-slate-900">{d.familyTitle}</h2>
              <dl className="mt-4 divide-y divide-slate-100 text-sm">
                <DetailRow label={d.fields.father} value={student.fatherName} />
                <DetailRow label={d.fields.mother} value={student.motherName} />
                <DetailRow label={d.fields.guardian} value={student.guardianName} />
                <div className="flex items-center justify-between gap-3 py-3">
                  <dt className="text-slate-500">{d.fields.guardianMobile}</dt>
                  <dd>
                    <a
                      href={`tel:${student.guardianMobile}`}
                      className="num inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                    >
                      <Handset width={13} height={13} />
                      {d.callNow}: {student.guardianMobile}
                    </a>
                  </dd>
                </div>
              </dl>
            </section>
          </div>
        </div>
      )}
    </main>
  );
}

function DetailRow({
  label,
  value,
  isNum = false,
}: {
  label: string;
  value: string;
  isNum?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <dt className="text-slate-500">{label}</dt>
      <dd className={`text-right font-medium text-slate-900 ${isNum ? "num" : ""}`}>{value}</dd>
    </div>
  );
}

export default function StudentDetailPage() {
  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900">
      <Navbar />
      <Suspense
        fallback={
          <div className="mx-auto max-w-[960px] px-4 py-16 text-center text-sm text-slate-500">
            Loading...
          </div>
        }
      >
        <StudentDetailContent />
      </Suspense>
      <Footer />
    </div>
  );
}

"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRotateRight,
  Handset,
  Persons,
  ShieldCheck,
  ShieldKeyhole,
} from "@gravity-ui/icons";
import Footer from "@/app/components/Footer";
import Navbar from "@/app/components/Navbar";
import { copy } from "@/app/content/copy";
import { useLanguage } from "@/app/context/LanguageContext";
import { useSession } from "@/app/lib/auth-client";
import {
  formatFloorLabel,
  getInitials,
  getLocationLabel,
  getRollTypeLabel,
  getSemesterLabel,
  getShiftLabel,
  getTechnologyLabel,
} from "@/app/lib/hostelConfig";
import {
  getPublicOrAdminStudentById,
  type PublicStudent,
  type Student,
} from "@/app/services/studentsApi";

function isFullAdminStudent(s: Student | PublicStudent | null): s is Student {
  return Boolean(s && "mobile" in s);
}

function StudentDetailContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const { language } = useLanguage();
  const { data: session, isPending: sessionLoading } = useSession();
  const t = copy[language];
  const d = t.studentDetail;

  const userRole = (session?.user as { role?: string } | undefined)?.role;
  const isAdmin = userRole === "admin";

  const studentId = params?.id ?? "";
  const hints = useMemo(
    () => ({
      locationType: searchParams.get("locationType") ?? undefined,
      floor: searchParams.get("floor") ?? undefined,
      room: searchParams.get("room") ?? undefined,
    }),
    [searchParams],
  );

  const [student, setStudent] = useState<Student | PublicStudent | null>(null);
  const [serverSaysAdmin, setServerSaysAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (!studentId) return;
    const controller = new AbortController();
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await getPublicOrAdminStudentById(studentId, hints, controller.signal);
        if (!active || controller.signal.aborted) return;
        setStudent(res.data);
        setServerSaysAdmin(res.isAdmin);
      } catch (err) {
        if (!active || controller.signal.aborted) return;
        if (err instanceof DOMException && err.name === "AbortError") return;
        const status =
          err && typeof err === "object" && "status" in err
            ? (err as { status?: number }).status
            : undefined;
        if (status === 404) {
          setStudent(null);
        } else {
          setError(err instanceof Error ? err.message : d.errorTitle);
        }
      } finally {
        if (active && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      active = false;
      controller.abort();
    };
  }, [studentId, hints, reloadTick, d.errorTitle, isAdmin]);

  const backHref = isAdmin ? "/students" : "/";
  const backLabel = isAdmin ? d.backToList : t.navbar.links[0].label;

  return (
    <main className="mx-auto w-full max-w-[960px] px-4 py-10 md:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#23257A] hover:text-[#23257A]"
        >
          <ArrowLeft width={14} height={14} />
          {backLabel}
        </Link>

        {student && (
          <Link
            href={`/room/${encodeURIComponent(student.room)}`}
            className="inline-flex items-center gap-2 rounded-full bg-[#23257A] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#191B5C]"
          >
            <Persons width={14} height={14} />
            {d.backToRoom} (<span className="num">{student.room}</span>)
          </Link>
        )}
      </div>

      {loading ? (
        <div className="rounded-3xl border border-black/10 bg-white p-10 text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#EEF0FB] border-t-[#23257A]" />
          <p className="mt-4 text-sm font-medium text-[#23257A]">{d.loading}</p>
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
            href={backHref}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#23257A] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#191B5C]"
          >
            <ArrowLeft width={14} height={14} />
            {backLabel}
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Student Header Card */}
          <section className="overflow-hidden rounded-3xl border border-black/10 bg-[#111342] text-white shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-0.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/logo.jpeg"
                    alt={t.brand.sub}
                    className="h-full w-full rounded-full object-contain"
                  />
                </span>
                <div>
                  <p className="text-sm font-semibold">
                    {t.brand.name}{" "}
                    <span className="font-normal text-sky-300">{t.brand.branch}</span>
                  </p>
                  <p className="text-[10px] tracking-[0.18em] text-slate-300">
                    {t.brand.sub}
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-sky-200">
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
                <p className="mt-1 text-sm font-medium text-sky-200">
                  {getTechnologyLabel(student.department, language)}
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="num rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                    {formatFloorLabel(student.floor, language)} •{" "}
                    {getLocationLabel(student.locationType, language)} • {d.fields.room}:{" "}
                    {student.room}
                  </span>
                  <span className="num rounded-full bg-black/25 px-3 py-1 text-xs font-medium text-slate-100">
                    {getRollTypeLabel(student.rollType, language)}: {student.rollNumber}
                  </span>
                  {student.bloodGroup && (
                    <span className="num rounded-full bg-[#d01f4b]/80 px-3 py-1 text-xs font-semibold text-white">
                      {student.bloodGroup}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Details Grid */}
          <div className="grid gap-6 md:grid-cols-2">
            {/* Public / Student Info */}
            <section className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm">
              <h2 className="text-base font-semibold text-slate-900">{d.personalTitle}</h2>
              <dl className="mt-4 divide-y divide-slate-100 text-sm">
                <DetailRow
                  label={d.fields.technology}
                  value={getTechnologyLabel(student.department, language)}
                />
                <DetailRow
                  label={d.fields.semester}
                  value={getSemesterLabel(student.semester, language)}
                />
                <DetailRow
                  label={d.fields.shift}
                  value={student.shift ? getShiftLabel(student.shift, language) : "—"}
                />
                <DetailRow label={d.fields.session} value={student.session} isNum />
                <DetailRow label={d.fields.bloodGroup} value={student.bloodGroup || "—"} isNum />
                <DetailRow
                  label={getRollTypeLabel(student.rollType, language)}
                  value={student.rollNumber}
                  isNum
                />
                <DetailRow
                  label={d.fields.floor}
                  value={formatFloorLabel(student.floor, language)}
                  isNum
                />
                <DetailRow
                  label={d.fields.block}
                  value={getLocationLabel(student.locationType, language)}
                />
                <DetailRow label={d.fields.room} value={student.room} isNum />
              </dl>
            </section>

            {/* Private Parent / Contact Info — ADMIN ONLY */}
            <section className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm">
              <h2 className="text-base font-semibold text-slate-900">{d.familyTitle}</h2>

              {sessionLoading ? (
                <div className="mt-6 h-32 animate-pulse rounded-2xl bg-slate-100" />
              ) : serverSaysAdmin && isFullAdminStudent(student) ? (
                <dl className="mt-4 divide-y divide-slate-100 text-sm">
                  <div className="flex items-center justify-between gap-3 py-3">
                    <dt className="text-slate-500">{d.fields.mobile}</dt>
                    <dd>
                      <a
                        href={`tel:${student.mobile}`}
                        className="num inline-flex items-center gap-1.5 rounded-full bg-[#EEF0FB] px-3 py-1 font-semibold text-[#23257A] transition hover:bg-[#dfe3f8]"
                      >
                        <Handset width={13} height={13} />
                        {student.mobile}
                      </a>
                    </dd>
                  </div>
                  {student.emergencyMobile ? (
                    <PhoneRow label={d.fields.emergencyMobile} phone={student.emergencyMobile} />
                  ) : (
                    <DetailRow label={d.fields.emergencyMobile} value="—" />
                  )}
                  <DetailRow label={d.fields.birthOrNid} value={student.birthOrNid || "—"} isNum />
                  <DetailRow label={d.fields.father} value={student.fatherName || "—"} />
                  {student.fatherMobile ? (
                    <PhoneRow label={d.fields.fatherMobile} phone={student.fatherMobile} />
                  ) : (
                    <DetailRow label={d.fields.fatherMobile} value="—" />
                  )}
                  <DetailRow label={d.fields.mother} value={student.motherName || "—"} />
                  {student.motherMobile ? (
                    <PhoneRow label={d.fields.motherMobile} phone={student.motherMobile} />
                  ) : (
                    <DetailRow label={d.fields.motherMobile} value="—" />
                  )}
                  <DetailRow label={d.fields.guardian} value={student.guardianName || "—"} />
                  {student.guardianMobile ? (
                    <div className="flex items-center justify-between gap-3 py-3">
                      <dt className="text-slate-500">{d.fields.guardianMobile}</dt>
                      <dd>
                        <a
                          href={`tel:${student.guardianMobile}`}
                          className="num inline-flex items-center gap-1.5 rounded-full bg-[#23257A] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#191B5C]"
                        >
                          <Handset width={13} height={13} />
                          {d.callNow}: {student.guardianMobile}
                        </a>
                      </dd>
                    </div>
                  ) : (
                    <DetailRow label={d.fields.guardianMobile} value="—" />
                  )}
                </dl>
              ) : (
                <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/80 p-6 text-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-[#d01f4b]">
                    <ShieldKeyhole width={22} height={22} />
                  </span>
                  <h3 className="mt-3 text-sm font-semibold text-slate-900">
                    {d.privateLockedTitle}
                  </h3>
                  <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
                    {d.privateLockedBody}
                  </p>
                </div>
              )}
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

function PhoneRow({ label, phone }: { label: string; phone: string }) {
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <dt className="text-slate-500">{label}</dt>
      <dd>
        <a
          href={`tel:${phone}`}
          className="num inline-flex items-center gap-1 font-medium text-[#23257A] hover:underline"
        >
          <Handset width={12} height={12} />
          {phone}
        </a>
      </dd>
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

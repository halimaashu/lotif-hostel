"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowRotateRight, Persons } from "@gravity-ui/icons";
import Footer from "@/app/components/Footer";
import Navbar from "@/app/components/Navbar";
import { copy } from "@/app/content/copy";
import { useLanguage } from "@/app/context/LanguageContext";
import {
  formatFloorLabel,
  getInitials,
  getLocationLabel,
  getRollTypeLabel,
  getTechnologyLabel,
} from "@/app/lib/hostelConfig";
import { getPublicRoomStudents, type PublicStudent } from "@/app/services/studentsApi";

export default function RoomScanPage() {
  const params = useParams<{ room: string }>();
  const roomNumber = decodeURIComponent(params?.room ?? "").trim();

  const { language } = useLanguage();
  const t = copy[language];
  const r = t.roomPage;

  const [students, setStudents] = useState<PublicStudent[]>([]);
  const [totalResidents, setTotalResidents] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (!roomNumber) return;
    const controller = new AbortController();
    let active = true;

    async function loadRoom() {
      setLoading(true);
      setError(null);
      try {
        const res = await getPublicRoomStudents(roomNumber, controller.signal);
        if (!active || controller.signal.aborted) return;
        setStudents(res.data);
        setTotalResidents(res.totalStudents);
      } catch (err) {
        if (!active || controller.signal.aborted) return;
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : r.errorTitle);
        setStudents([]);
      } finally {
        if (active && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadRoom();
    return () => {
      active = false;
      controller.abort();
    };
  }, [roomNumber, reloadTick, r.errorTitle]);

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900">
      <Navbar />

      <main className="mx-auto w-full max-w-[1040px] px-4 py-10 md:px-8">
        <div className="mb-6 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#23257A] hover:text-[#23257A]"
          >
            <ArrowLeft width={14} height={14} />
            {t.navbar.links[0].label}
          </Link>
        </div>

        <section className="rounded-3xl bg-[#111342] p-6 text-white shadow-lg sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-300">
                {r.badge}
              </span>
              <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
                {r.titlePrefix} <span className="num text-[#ff6b8b]">{roomNumber}</span>
              </h1>
              <p className="mt-2 max-w-xl text-sm text-slate-200/85">{r.subtitle}</p>
            </div>

            <div className="flex items-center gap-3 self-start rounded-2xl border border-white/15 bg-white/10 px-5 py-3.5 backdrop-blur sm:self-center">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-sky-200">
                <Persons width={20} height={20} />
              </span>
              <div>
                <p className="text-[11px] font-medium text-slate-200">{r.countLabel}</p>
                <p className="num text-xl font-bold text-white">
                  {loading
                    ? "…"
                    : `${totalResidents} ${
                        totalResidents === 1 ? r.residentsUnitSingular : r.residentsUnitPlural
                      }`}
                </p>
              </div>
            </div>
          </div>
        </section>

        {loading ? (
          <div className="mt-6 space-y-3">
            <p className="text-sm font-medium text-[#23257A]">{r.loading}</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="h-44 animate-pulse rounded-3xl border border-black/5 bg-slate-200/70"
                />
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="mt-6 rounded-3xl border border-red-200 bg-red-50 p-6 text-red-900">
            <h2 className="text-base font-semibold">{r.errorTitle}</h2>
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
        ) : students.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <h2 className="text-lg font-semibold text-slate-900">{r.emptyTitle}</h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">{r.emptyBody}</p>
            <Link
              href="/"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#23257A] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#191B5C]"
            >
              {t.navbar.links[0].label}
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {students.map((student) => (
              <article
                key={student._id}
                className="flex flex-col justify-between rounded-3xl border border-black/10 bg-white p-5 shadow-sm transition hover:border-[#23257A]/60 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center gap-4">
                    {student.photoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={student.photoUrl}
                        alt={student.name}
                        className="h-16 w-16 shrink-0 rounded-2xl object-cover ring-1 ring-black/10"
                      />
                    ) : (
                      <span className="num flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#EEF0FB] text-lg font-bold text-[#23257A]">
                        {getInitials(student.name) || "?"}
                      </span>
                    )}

                    <div className="min-w-0 flex-1">
                      <h2 className="truncate text-lg font-semibold text-slate-900">
                        {student.name}
                      </h2>
                      <p className="truncate text-xs font-medium text-[#23257A]">
                        {getTechnologyLabel(student.department, language)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-slate-50 p-3 text-xs">
                    <div>
                      <span className="block text-[11px] text-slate-400">
                        {getRollTypeLabel(student.rollType, language)}
                      </span>
                      <span className="num font-semibold text-slate-900">{student.rollNumber}</span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-slate-400">
                        {t.directory.card.room}
                      </span>
                      <span className="num font-semibold text-slate-900">
                        {student.room} ({formatFloorLabel(student.floor, language)},{" "}
                        {getLocationLabel(student.locationType, language)})
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <Link
                    href={`/student/${student._id}?${new URLSearchParams({
                      locationType: student.locationType,
                      floor: student.floor,
                      room: student.room,
                    }).toString()}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#23257A] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#191B5C]"
                  >
                    {t.directory.card.viewDetails}
                    <ArrowRight width={14} height={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowRotateRight,
  ChevronLeft,
  ChevronRight,
  Magnifier,
  Sliders,
} from "@gravity-ui/icons";
import { copy } from "@/app/content/copy";
import { useLanguage } from "@/app/context/LanguageContext";
import {
  DEPARTMENT_OPTIONS,
  LOCATION_OPTIONS,
  SEMESTER_OPTIONS,
  SESSION_OPTIONS,
  getDepartmentLabel,
  getFloorOptions,
  getInitials,
  getLocationLabel,
  getRollTypeLabel,
  localizeOptions,
} from "@/app/lib/hostelConfig";
import {
  ApiRequestError,
  buildStudentsSearchParams,
  checkApiHealth,
  getStudents,
  type Student,
} from "@/app/services/studentsApi";

type FilterState = {
  search: string;
  department: string;
  semester: string;
  session: string;
  locationType: string;
  floor: string;
  room: string;
  page: number;
  limit: number;
};

const DEFAULT_FILTERS: FilterState = {
  search: "",
  department: "",
  semester: "",
  session: "",
  locationType: "",
  floor: "",
  room: "",
  page: 1,
  limit: 10,
};

function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}

function readFiltersFromWindow(): FilterState {
  if (typeof window === "undefined") return DEFAULT_FILTERS;
  const sp = new URLSearchParams(window.location.search);
  const parsedPage = Number(sp.get("page"));
  const parsedLimit = Number(sp.get("limit"));
  return {
    search: sp.get("search") ?? "",
    department: sp.get("department") ?? "",
    semester: sp.get("semester") ?? "",
    session: sp.get("session") ?? "",
    locationType: sp.get("locationType") ?? "",
    floor: sp.get("floor") ?? "",
    room: sp.get("room") ?? "",
    page: Number.isFinite(parsedPage) && parsedPage >= 1 ? parsedPage : 1,
    limit: [6, 10, 20].includes(parsedLimit) ? parsedLimit : 10,
  };
}

type StudentDirectoryProps = {
  refreshTrigger?: number;
  syncUrl?: boolean;
  id?: string;
};

export default function StudentDirectory({
  refreshTrigger = 0,
  syncUrl = false,
  id = "students-directory",
}: StudentDirectoryProps) {
  const { language } = useLanguage();
  const t = copy[language];
  const d = t.directory;

  const [filters, setFilters] = useState<FilterState>(() =>
    syncUrl ? readFiltersFromWindow() : DEFAULT_FILTERS,
  );
  const [students, setStudents] = useState<Student[]>([]);
  const [totalStudents, setTotalStudents] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [health, setHealth] = useState<"checking" | "online" | "offline">("checking");
  const [manualReload, setManualReload] = useState(0);

  const debouncedSearch = useDebouncedValue(filters.search, 350);
  const debouncedRoom = useDebouncedValue(filters.room, 350);

  const effectiveQuery = useMemo(
    () => ({
      search: debouncedSearch,
      department: filters.department,
      semester: filters.semester,
      session: filters.session,
      locationType: filters.locationType,
      floor: filters.floor,
      room: debouncedRoom,
      page: filters.page,
      limit: filters.limit,
    }),
    [
      debouncedSearch,
      debouncedRoom,
      filters.department,
      filters.semester,
      filters.session,
      filters.locationType,
      filters.floor,
      filters.page,
      filters.limit,
    ],
  );

  useEffect(() => {
    if (!syncUrl || typeof window === "undefined") return;
    const sp = buildStudentsSearchParams({
      ...effectiveQuery,
      page: effectiveQuery.page > 1 ? effectiveQuery.page : undefined,
      limit: effectiveQuery.limit !== 10 ? effectiveQuery.limit : undefined,
    });
    const qs = sp.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, "", nextUrl);
  }, [syncUrl, effectiveQuery]);

  const verifyHealth = useCallback(async (signal?: AbortSignal) => {
    setHealth("checking");
    try {
      await checkApiHealth(signal);
      setHealth("online");
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setHealth("offline");
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    verifyHealth(controller.signal);
    return () => controller.abort();
  }, [verifyHealth, manualReload, refreshTrigger]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await getStudents(effectiveQuery, controller.signal);
        if (!active) return;
        setStudents(res.data);
        setTotalStudents(res.totalStudents);
        setCurrentPage(res.currentPage);
        setTotalPages(res.totalPages);
      } catch (err) {
        if (!active) return;
        if (err instanceof DOMException && err.name === "AbortError") return;
        const msg =
          err instanceof ApiRequestError
            ? err.message
            : err instanceof Error
              ? err.message
              : d.errorTitle;
        setError(msg);
        setStudents([]);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
      controller.abort();
    };
  }, [effectiveQuery, refreshTrigger, manualReload, d.errorTitle]);

  const floorOptions = useMemo(
    () => localizeOptions(getFloorOptions(filters.locationType), language),
    [filters.locationType, language],
  );
  const deptOptions = useMemo(() => localizeOptions(DEPARTMENT_OPTIONS, language), [language]);
  const semOptions = useMemo(() => localizeOptions(SEMESTER_OPTIONS, language), [language]);
  const sessOptions = useMemo(() => localizeOptions(SESSION_OPTIONS, language), [language]);
  const locOptions = useMemo(() => localizeOptions(LOCATION_OPTIONS, language), [language]);

  const hasActiveFilters = Boolean(
    filters.search ||
      filters.department ||
      filters.semester ||
      filters.session ||
      filters.locationType ||
      filters.floor ||
      filters.room,
  );

  function updateFilter<K extends keyof FilterState>(key: K, value: FilterState[K]) {
    setFilters((prev) => {
      const next: FilterState = {
        ...prev,
        [key]: value,
        page: key === "page" ? (value as number) : 1,
      };
      if (key === "locationType") {
        next.floor = "";
      }
      return next;
    });
  }

  function clearAllFilters() {
    setFilters((prev) => ({ ...DEFAULT_FILTERS, limit: prev.limit }));
  }

  const healthBadge =
    health === "online"
      ? { dot: "bg-emerald-500", text: d.healthOnline, cls: "border-emerald-200 bg-emerald-50 text-emerald-800" }
      : health === "offline"
        ? { dot: "bg-red-500", text: d.healthOffline, cls: "border-red-200 bg-red-50 text-red-700" }
        : { dot: "bg-amber-400 animate-pulse", text: d.healthChecking, cls: "border-slate-200 bg-slate-50 text-slate-600" };

  return (
    <section id={id} className="mx-auto w-full max-w-[1280px] scroll-mt-20 px-4 py-12 md:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold tracking-[0.2em] text-emerald-700">{d.index}</span>
          <h2 className="mt-2 text-3xl font-semibold leading-tight text-slate-900 sm:text-4xl">
            {d.titleBefore}
            <span className="text-emerald-600">{d.titleEmphasis}</span>
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">{d.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold ${healthBadge.cls}`}
          >
            <span className={`h-2 w-2 rounded-full ${healthBadge.dot}`} />
            {healthBadge.text}
          </span>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700">
            {d.totalLabel}:{" "}
            <strong className="num text-emerald-700">{totalStudents}</strong>
          </span>

          <button
            type="button"
            onClick={() => setManualReload((n) => n + 1)}
            aria-label={d.retry}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-white text-slate-600 transition hover:border-emerald-500 hover:text-emerald-700"
          >
            <ArrowRotateRight width={15} height={15} />
          </button>
        </div>
      </div>

      {/* Search & Filters Bar */}
      <div className="mt-6 rounded-3xl border border-black/10 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-3 md:grid-cols-[1fr_auto_auto]">
          {/* Search Input */}
          <div className="relative">
            <Magnifier
              width={18}
              height={18}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={filters.search}
              onChange={(e) => updateFilter("search", e.target.value)}
              placeholder={d.searchPlaceholder}
              aria-label={d.searchPlaceholder}
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          {/* Room filter */}
          <div>
            <input
              type="text"
              value={filters.room}
              onChange={(e) => updateFilter("room", e.target.value)}
              placeholder={d.roomPlaceholder}
              aria-label={d.filters.room}
              className="num h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 md:w-40"
            />
          </div>

          {/* Per-page selector */}
          <div className="flex items-center gap-2">
            <label htmlFor={`${id}-limit`} className="whitespace-nowrap text-xs font-medium text-slate-500">
              {d.filters.limit}
            </label>
            <select
              id={`${id}-limit`}
              value={filters.limit}
              onChange={(e) => updateFilter("limit", Number(e.target.value))}
              className="num h-11 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm font-medium text-slate-800 outline-none transition focus:border-emerald-500 focus:bg-white"
            >
              {[6, 10, 20].map((n) => (
                <option key={n} value={n}>
                  {n} {d.pagination.perPageSuffix}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 5 Dropdown Filters */}
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <FilterSelect
            label={d.filters.department}
            allLabel={d.allOption}
            value={filters.department}
            options={deptOptions}
            onChange={(val) => updateFilter("department", val)}
          />
          <FilterSelect
            label={d.filters.semester}
            allLabel={d.allOption}
            value={filters.semester}
            options={semOptions}
            onChange={(val) => updateFilter("semester", val)}
          />
          <FilterSelect
            label={d.filters.session}
            allLabel={d.allOption}
            value={filters.session}
            options={sessOptions}
            onChange={(val) => updateFilter("session", val)}
          />
          <FilterSelect
            label={d.filters.locationType}
            allLabel={d.allOption}
            value={filters.locationType}
            options={locOptions}
            onChange={(val) => updateFilter("locationType", val)}
          />
          <FilterSelect
            label={d.filters.floor}
            allLabel={d.allOption}
            value={filters.floor}
            options={floorOptions}
            onChange={(val) => updateFilter("floor", val)}
          />
        </div>

        {hasActiveFilters && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <Sliders width={14} height={14} />
              {d.showingLabel} <span className="num font-semibold text-slate-700">{currentPage}</span>{" "}
              {d.ofLabel} <span className="num font-semibold text-slate-700">{totalPages}</span>
            </span>
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-xs font-semibold text-emerald-700 transition hover:text-emerald-800 hover:underline"
            >
              {d.clearFilters}
            </button>
          </div>
        )}
      </div>

      {/* Room summary banner when filtering by room */}
      {!loading && !error && debouncedRoom.trim() && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-sm text-emerald-950">
          <p className="font-semibold">
            {d.roomResidentCountPrefix}{" "}
            <span className="num text-emerald-700">{debouncedRoom.trim()}</span>
            {d.roomResidentCountMiddle}{" "}
            <span className="num font-bold text-emerald-700">{totalStudents}</span>{" "}
            {d.roomResidentCountSuffix}
          </p>
          <Link
            href={`/room/${encodeURIComponent(debouncedRoom.trim())}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
          >
            {d.card.openRoomView}
            <ArrowRight width={13} height={13} />
          </Link>
        </div>
      )}

      {/* States */}
      {loading ? (
        <div className="mt-6">
          <p className="mb-4 text-sm font-medium text-emerald-700">{d.loadingText}</p>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: Math.min(filters.limit, 6) }).map((_, i) => (
              <div
                key={i}
                className="h-44 animate-pulse rounded-3xl border border-black/5 bg-slate-100/80 p-5"
              />
            ))}
          </div>
        </div>
      ) : error ? (
        <div className="mt-6 rounded-3xl border border-red-200 bg-red-50 p-6 text-red-900">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-semibold">{d.errorTitle}</h3>
              <p className="mt-1 text-sm text-red-700">{error}</p>
            </div>
            <button
              type="button"
              onClick={() => setManualReload((n) => n + 1)}
              className="inline-flex items-center gap-2 self-start rounded-full bg-red-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-red-700"
            >
              <ArrowRotateRight width={14} height={14} />
              {d.retry}
            </button>
          </div>
        </div>
      ) : students.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-dashed border-slate-300 bg-slate-50/70 p-10 text-center">
          <h3 className="text-lg font-semibold text-slate-800">{d.emptyTitle}</h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">{d.emptyBody}</p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="mt-4 inline-flex items-center rounded-full bg-emerald-600 px-5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
            >
              {d.clearFilters}
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Clean Initial Student Cards: Photo, Name, Department, Roll, Room No + View Details */}
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {students.map((student) => (
              <article
                key={student._id}
                className="flex flex-col justify-between rounded-3xl border border-black/10 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-500/60 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center gap-3.5">
                    {student.photoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={student.photoUrl}
                        alt={student.name}
                        className="h-14 w-14 shrink-0 rounded-2xl object-cover ring-1 ring-black/10"
                      />
                    ) : (
                      <span className="num flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-base font-bold text-emerald-800">
                        {getInitials(student.name) || "?"}
                      </span>
                    )}

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-base font-semibold text-slate-900">
                        {student.name}
                      </h3>
                      <p className="truncate text-xs font-medium text-emerald-700">
                        {getDepartmentLabel(student.department, language, true)}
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
                      <span className="block text-[11px] text-slate-400">{d.card.room}</span>
                      <Link
                        href={`/room/${encodeURIComponent(student.room)}`}
                        className="num inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline"
                      >
                        {student.room}
                        <span className="font-normal text-slate-500">
                          ({getLocationLabel(student.locationType, language)})
                        </span>
                      </Link>
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <Link
                    href={`/student/${student._id}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                  >
                    {d.card.viewDetails}
                    <ArrowRight width={14} height={14} />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-black/10 bg-white px-4 py-3"
            >
              <span className="text-xs font-medium text-slate-600">
                {d.showingLabel}{" "}
                <strong className="num text-slate-900">{currentPage}</strong> {d.ofLabel}{" "}
                <strong className="num text-slate-900">{totalPages}</strong>
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => updateFilter("page", Math.max(1, currentPage - 1))}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-500 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft width={14} height={14} />
                  {d.pagination.prev}
                </button>

                {Array.from({ length: totalPages }, (_, idx) => idx + 1)
                  .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
                  .map((p, idx, arr) => {
                    const prev = arr[idx - 1];
                    const showEllipsis = prev && p - prev > 1;
                    return (
                      <span key={p} className="inline-flex items-center gap-1.5">
                        {showEllipsis && <span className="px-1 text-xs text-slate-400">…</span>}
                        <button
                          type="button"
                          onClick={() => updateFilter("page", p)}
                          aria-current={p === currentPage ? "page" : undefined}
                          className={`num flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold transition ${
                            p === currentPage
                              ? "bg-emerald-600 text-white"
                              : "border border-slate-200 text-slate-700 hover:border-emerald-500 hover:text-emerald-700"
                          }`}
                        >
                          {p}
                        </button>
                      </span>
                    );
                  })}

                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => updateFilter("page", Math.min(totalPages, currentPage + 1))}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-500 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {d.pagination.next}
                  <ChevronRight width={14} height={14} />
                </button>
              </div>
            </nav>
          )}
        </>
      )}
    </section>
  );
}

function FilterSelect({
  label,
  allLabel,
  value,
  options,
  onChange,
}: {
  label: string;
  allLabel: string;
  value: string;
  options: { id: string; label: string }[];
  onChange: (val: string) => void;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[11px] font-semibold text-slate-500">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm text-slate-800 outline-none transition focus:border-emerald-500 focus:bg-white"
      >
        <option value="">
          {allLabel} — {label}
        </option>
        {options.map((opt) => (
          <option key={opt.id} value={opt.id}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}

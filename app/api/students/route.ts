import { NextResponse } from "next/server";
import { getLegacyTechnologyId } from "@/app/lib/hostelConfig";
import {
  BACKEND_API_URL,
  proxyBackendJson,
  requireAdminSession,
} from "@/app/lib/serverApi";

async function fetchAllPagesForDepartment(baseParams: URLSearchParams, deptValue: string) {
  const results: Record<string, unknown>[] = [];
  let page = 1;
  let totalPages = 1;

  while (page <= totalPages) {
    const sp = new URLSearchParams(baseParams);
    sp.set("department", deptValue);
    sp.set("page", String(page));
    sp.set("limit", "100");

    const res = await fetch(`${BACKEND_API_URL}/students?${sp.toString()}`, {
      method: "GET",
      cache: "no-store",
      headers: { Accept: "application/json" },
    });

    if (!res.ok) break;
    const body = await res.json().catch(() => ({}));
    const list = Array.isArray(body?.data) ? body.data : [];
    results.push(...list);
    totalPages = typeof body?.totalPages === "number" ? Math.max(1, body.totalPages) : 1;
    page += 1;
  }

  return results;
}

export async function GET(request: Request) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const department = url.searchParams.get("department")?.trim() ?? "";
  const legacyDepartment = department ? getLegacyTechnologyId(department) : null;

  if (department && legacyDepartment) {
    try {
      const page = Math.max(1, Number(url.searchParams.get("page") ?? "1") || 1);
      const limit = Math.max(1, Number(url.searchParams.get("limit") ?? "10") || 10);

      const [newList, legacyList] = await Promise.all([
        fetchAllPagesForDepartment(url.searchParams, department),
        fetchAllPagesForDepartment(url.searchParams, legacyDepartment),
      ]);

      const mergedMap = new Map<string, Record<string, unknown>>();
      for (const item of [...newList, ...legacyList]) {
        const id = String(item?._id ?? "");
        if (id && !mergedMap.has(id)) {
          mergedMap.set(id, item);
        }
      }

      const merged = Array.from(mergedMap.values()).sort((a, b) => {
        const aTime = new Date(String(a.createdAt ?? 0)).getTime();
        const bTime = new Date(String(b.createdAt ?? 0)).getTime();
        return bTime - aTime;
      });

      const totalStudents = merged.length;
      const totalPages = Math.max(1, Math.ceil(totalStudents / limit));
      const safePage = Math.min(page, totalPages);
      const start = (safePage - 1) * limit;
      const paged = merged.slice(start, start + limit);

      return NextResponse.json({
        success: true,
        totalStudents,
        currentPage: safePage,
        totalPages,
        data: paged,
      });
    } catch {
      return NextResponse.json(
        { success: false, message: `Could not reach backend API at ${BACKEND_API_URL}.` },
        { status: 502 },
      );
    }
  }

  return proxyBackendJson(`${BACKEND_API_URL}/students${url.search}`, {
    method: "GET",
  });
}

export async function POST(request: Request) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const body = await request.text();
  return proxyBackendJson(`${BACKEND_API_URL}/students`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  });
}

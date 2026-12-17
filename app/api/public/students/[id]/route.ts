import { NextResponse } from "next/server";
import {
  BACKEND_API_URL,
  getServerSession,
  normalizePhotoUrl,
  sanitizePublicStudent,
} from "@/app/lib/serverApi";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const studentId = decodeURIComponent(id ?? "").trim();

  if (!studentId) {
    return NextResponse.json(
      { success: false, message: "Student ID is required." },
      { status: 400 },
    );
  }

  const url = new URL(request.url);
  const locationType = url.searchParams.get("locationType") ?? "";
  const floor = url.searchParams.get("floor") ?? "";
  const room = url.searchParams.get("room") ?? "";

  try {
    let found: Record<string, unknown> | null = null;

    // Fast path when room hints are provided
    if (room || locationType || floor) {
      const sp = new URLSearchParams({ page: "1", limit: "50" });
      if (locationType) sp.set("locationType", locationType);
      if (floor) sp.set("floor", floor);
      if (room) sp.set("room", room);

      const hintedRes = await fetch(`${BACKEND_API_URL}/students?${sp.toString()}`, {
        method: "GET",
        cache: "no-store",
        headers: { Accept: "application/json" },
      });
      if (hintedRes.ok) {
        const hintedBody = await hintedRes.json().catch(() => ({}));
        const list = Array.isArray(hintedBody?.data) ? hintedBody.data : [];
        found =
          list.find((s: Record<string, unknown>) => String(s?._id ?? "") === studentId) ?? null;
      }
    }

    // Paginated lookup using GET /api/students
    if (!found) {
      let page = 1;
      let totalPages = 1;

      while (page <= totalPages && !found) {
        const sp = new URLSearchParams({ page: String(page), limit: "100" });
        const res = await fetch(`${BACKEND_API_URL}/students?${sp.toString()}`, {
          method: "GET",
          cache: "no-store",
          headers: { Accept: "application/json" },
        });
        if (!res.ok) {
          const errBody = await res.json().catch(() => ({}));
          return NextResponse.json(
            { success: false, message: errBody?.message ?? "Failed to load student." },
            { status: res.status },
          );
        }
        const body = await res.json().catch(() => ({}));
        const list = Array.isArray(body?.data) ? body.data : [];
        totalPages = typeof body?.totalPages === "number" ? Math.max(1, body.totalPages) : 1;
        found =
          list.find((s: Record<string, unknown>) => String(s?._id ?? "") === studentId) ?? null;
        page += 1;
      }
    }

    if (!found) {
      return NextResponse.json(
        { success: false, message: "Student not found." },
        { status: 404 },
      );
    }

    const session = await getServerSession();
    const isAdmin = (session?.user as { role?: string } | undefined)?.role === "admin";

    if (isAdmin) {
      return NextResponse.json({
        success: true,
        isAdmin: true,
        data: {
          ...found,
          photoUrl: normalizePhotoUrl(found.photoUrl),
        },
      });
    }

    return NextResponse.json({
      success: true,
      isAdmin: false,
      data: sanitizePublicStudent(found),
    });
  } catch {
    return NextResponse.json(
      { success: false, message: `Could not reach backend API at ${BACKEND_API_URL}.` },
      { status: 502 },
    );
  }
}

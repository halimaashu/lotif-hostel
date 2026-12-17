import { NextResponse } from "next/server";
import { BACKEND_API_URL, sanitizePublicStudent } from "@/app/lib/serverApi";

export async function GET(
  _request: Request,
  context: { params: Promise<{ room: string }> },
) {
  const { room } = await context.params;
  const roomNumber = decodeURIComponent(room ?? "").trim();

  if (!roomNumber) {
    return NextResponse.json(
      { success: false, message: "Room number is required." },
      { status: 400 },
    );
  }

  const sp = new URLSearchParams({
    room: roomNumber,
    limit: "100",
    page: "1",
  });

  try {
    const res = await fetch(`${BACKEND_API_URL}/students?${sp.toString()}`, {
      method: "GET",
      cache: "no-store",
      headers: { Accept: "application/json" },
    });

    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      return NextResponse.json(
        { success: false, message: body?.message ?? "Failed to load room details." },
        { status: res.status },
      );
    }

    const rawList = Array.isArray(body?.data) ? body.data : [];
    const exactRoomList = rawList.filter(
      (item: Record<string, unknown>) =>
        String(item?.room ?? "").trim().toLowerCase() === roomNumber.toLowerCase(),
    );
    const listToExpose = exactRoomList.length > 0 ? exactRoomList : rawList;
    const publicStudents = listToExpose.map((item: Record<string, unknown>) =>
      sanitizePublicStudent(item),
    );

    return NextResponse.json({
      success: true,
      room: roomNumber,
      totalStudents: publicStudents.length,
      data: publicStudents,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: `Could not reach backend API at ${BACKEND_API_URL}.` },
      { status: 502 },
    );
  }
}

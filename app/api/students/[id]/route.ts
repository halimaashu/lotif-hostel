import { NextResponse } from "next/server";
import {
  BACKEND_API_URL,
  proxyBackendJson,
  requireAdminSession,
} from "@/app/lib/serverApi";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const studentId = decodeURIComponent(id ?? "").trim();
  if (!studentId) {
    return NextResponse.json(
      { success: false, message: "Student ID is required." },
      { status: 400 },
    );
  }

  const body = await request.text();
  return proxyBackendJson(`${BACKEND_API_URL}/students/${encodeURIComponent(studentId)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body,
  });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const studentId = decodeURIComponent(id ?? "").trim();
  if (!studentId) {
    return NextResponse.json(
      { success: false, message: "Student ID is required." },
      { status: 400 },
    );
  }

  return proxyBackendJson(`${BACKEND_API_URL}/students/${encodeURIComponent(studentId)}`, {
    method: "DELETE",
  });
}

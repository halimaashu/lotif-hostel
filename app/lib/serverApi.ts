import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { getAuth } from "@/app/lib/auth";

const RAW_BACKEND_URL = (
  process.env.BACKEND_API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:5000"
).replace(/\/+$/, "");

export const BACKEND_API_URL = RAW_BACKEND_URL.endsWith("/api")
  ? RAW_BACKEND_URL
  : `${RAW_BACKEND_URL}/api`;

export type PublicStudentSummary = {
  _id: string;
  name: string;
  department: string;
  semester: string;
  shift: string | null;
  session: string;
  bloodGroup: string | null;
  rollType: string;
  rollNumber: string;
  floor: string;
  locationType: string;
  room: string;
  photoUrl: string | null;
};

export function normalizePhotoUrl(raw: unknown): string | null {
  if (Array.isArray(raw)) {
    const first = raw[0];
    return typeof first === "string" && first.trim() ? first : null;
  }
  return typeof raw === "string" && raw.trim() ? raw : null;
}

/**
 * Strips all private/sensitive fields (mobile, guardianMobile, father/mother names & phones, birthOrNid).
 */
export function sanitizePublicStudent(raw: Record<string, unknown>): PublicStudentSummary {
  return {
    _id: String(raw._id ?? ""),
    name: String(raw.name ?? ""),
    department: String(raw.department ?? ""),
    semester: String(raw.semester ?? ""),
    shift: typeof raw.shift === "string" && raw.shift ? raw.shift : null,
    session: String(raw.session ?? ""),
    bloodGroup: typeof raw.bloodGroup === "string" && raw.bloodGroup ? raw.bloodGroup : null,
    rollType: String(raw.rollType ?? ""),
    rollNumber: String(raw.rollNumber ?? ""),
    floor: String(raw.floor ?? ""),
    locationType: String(raw.locationType ?? ""),
    room: String(raw.room ?? ""),
    photoUrl: normalizePhotoUrl(raw.photoUrl),
  };
}

export async function getServerSession() {
  try {
    return await getAuth().api.getSession({
      headers: await headers(),
    });
  } catch {
    return null;
  }
}

export async function requireAdminSession() {
  const session = await getServerSession();
  if (!session?.user) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 },
      ),
    };
  }

  const role = (session.user as { role?: string }).role;
  if (role !== "admin") {
    return {
      ok: false as const,
      response: NextResponse.json(
        { success: false, message: "Administrator access required." },
        { status: 403 },
      ),
    };
  }

  return { ok: true as const, session };
}

export async function proxyBackendJson(url: string, init?: RequestInit) {
  try {
    const res = await fetch(url, {
      ...init,
      cache: "no-store",
      headers: {
        Accept: "application/json",
        ...init?.headers,
      },
    });
    const body = await res.json().catch(() => ({}));
    return NextResponse.json(body, { status: res.status });
  } catch {
    return NextResponse.json(
      { success: false, message: `Could not reach backend API at ${BACKEND_API_URL}.` },
      { status: 502 },
    );
  }
}

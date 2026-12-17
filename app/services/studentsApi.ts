import { devError, devLog } from "@/app/lib/devLogger";

export type PublicStudent = {
  _id: string;
  department: string;
  floor: string;
  locationType: string;
  name: string;
  photoUrl: string | null;
  rollNumber: string;
  rollType: string;
  room: string;
  semester: string;
  session: string;
  shift?: string | null;
  bloodGroup?: string | null;
};

export type Student = PublicStudent & {
  fatherName?: string;
  fatherMobile?: string | null;
  guardianMobile?: string;
  guardianName?: string;
  mobile: string;
  emergencyMobile?: string | null;
  motherName?: string;
  motherMobile?: string | null;
  birthOrNid?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type CreateStudentPayload = {
  department: string;
  fatherName: string;
  fatherMobile: string;
  floor: string;
  guardianMobile: string;
  guardianName: string;
  locationType: string;
  mobile: string;
  emergencyMobile: string;
  motherName: string;
  motherMobile: string;
  name: string;
  photoUrl: string | null;
  rollNumber: string;
  rollType: string;
  room: string;
  semester: string;
  session: string;
  shift: string;
  bloodGroup: string;
  birthOrNid: string;
};

export type UpdateStudentPayload = Partial<CreateStudentPayload>;

export type StudentsQueryParams = {
  search?: string;
  department?: string;
  semester?: string;
  session?: string;
  floor?: string;
  room?: string;
  locationType?: string;
  page?: number;
  limit?: number;
};

export type StudentsListResponse = {
  success: boolean;
  totalStudents: number;
  currentPage: number;
  totalPages: number;
  data: Student[];
};

export type PublicRoomResponse = {
  success: boolean;
  room: string;
  totalStudents: number;
  data: PublicStudent[];
};

export type StudentDetailResponse = {
  success: boolean;
  isAdmin: boolean;
  data: Student | PublicStudent;
};

export type MutateStudentResponse = {
  success?: boolean;
  message?: string;
  data?: Student;
  [key: string]: unknown;
};

export type HealthResponse = {
  success?: boolean;
  status?: string;
  message?: string;
  [key: string]: unknown;
};

export class ApiRequestError extends Error {
  status?: number;
  isNetworkError: boolean;

  constructor(message: string, options?: { status?: number; isNetworkError?: boolean }) {
    super(message);
    this.name = "ApiRequestError";
    this.status = options?.status;
    this.isNetworkError = Boolean(options?.isNetworkError);
  }
}

const IMGBB_API_KEY = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

function normalizePhotoUrl(raw: unknown): string | null {
  if (Array.isArray(raw)) {
    const first = raw[0];
    return typeof first === "string" && first.trim() ? first : null;
  }
  return typeof raw === "string" && raw.trim() ? raw : null;
}

export function buildStudentsSearchParams(params: StudentsQueryParams = {}): URLSearchParams {
  const searchParams = new URLSearchParams();

  const entries: [string, string | number | undefined][] = [
    ["search", params.search?.trim()],
    ["department", params.department],
    ["semester", params.semester],
    ["session", params.session],
    ["locationType", params.locationType],
    ["floor", params.floor],
    ["room", params.room?.trim()],
    ["page", params.page],
    ["limit", params.limit],
  ];

  for (const [key, value] of entries) {
    if (value !== undefined && value !== "") {
      searchParams.set(key, String(value));
    }
  }

  return searchParams;
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...init?.headers,
      },
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
    const netErr = new ApiRequestError("Could not reach the application server.", {
      isNetworkError: true,
    });
    devError("Network request failed", netErr);
    throw netErr;
  }

  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    const baseMessage =
      (typeof body?.message === "string" && body.message) ||
      (typeof body?.error === "string" && body.error) ||
      `Request failed with status ${response.status}.`;
    const extraDetails =
      body?.errors && typeof body.errors === "object"
        ? Object.values(body.errors)
            .map((v) => (typeof v === "string" ? v : (v as { message?: string })?.message))
            .filter(Boolean)
            .join(" • ")
        : Array.isArray(body?.details)
          ? body.details.filter((d: unknown) => typeof d === "string").join(" • ")
          : "";
    const message = extraDetails ? `${baseMessage}: ${extraDetails}` : baseMessage;
    const apiErr = new ApiRequestError(message, { status: response.status });
    devError(`API error (${response.status})`, apiErr);
    throw apiErr;
  }

  return body as T;
}

export async function checkApiHealth(signal?: AbortSignal): Promise<HealthResponse> {
  devLog("API request: GET /api/health");
  const res = await requestJson<HealthResponse>("/api/health", {
    method: "GET",
    cache: "no-store",
    signal,
  });
  devLog("API response: GET /api/health", res);
  return res;
}

/**
 * Admin-only: GET /api/students
 */
export async function getStudents(
  params: StudentsQueryParams = {},
  signal?: AbortSignal,
): Promise<StudentsListResponse> {
  const query = buildStudentsSearchParams(params).toString();
  const url = query ? `/api/students?${query}` : "/api/students";

  devLog("API request: GET /api/students", { query: query || "(none)" });

  const res = await requestJson<Partial<StudentsListResponse>>(url, {
    method: "GET",
    cache: "no-store",
    signal,
  });

  const rawData = Array.isArray(res.data) ? res.data : [];
  const data: Student[] = rawData.map((s) => ({
    ...s,
    photoUrl: normalizePhotoUrl(s.photoUrl),
  }));
  const totalStudents = typeof res.totalStudents === "number" ? res.totalStudents : data.length;
  const currentPage = typeof res.currentPage === "number" ? res.currentPage : params.page ?? 1;
  const totalPages = typeof res.totalPages === "number" ? Math.max(1, res.totalPages) : 1;

  const normalized = {
    success: res.success ?? true,
    totalStudents,
    currentPage,
    totalPages,
    data,
  };

  devLog("API response: GET /api/students", {
    success: normalized.success,
    totalStudents: normalized.totalStudents,
    currentPage: normalized.currentPage,
    totalPages: normalized.totalPages,
    returnedCount: normalized.data.length,
  });

  return normalized;
}

/**
 * Admin-only: POST /api/students
 */
export async function createStudent(payload: CreateStudentPayload): Promise<MutateStudentResponse> {
  devLog("API request: POST /api/students", payload);
  const res = await requestJson<MutateStudentResponse>("/api/students", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  devLog("API response: POST /api/students", {
    success: res.success,
    message: res.message,
    createdId: res.data?._id ?? null,
  });
  return res;
}

/**
 * Admin-only: PATCH /api/students/:id
 */
export async function updateStudent(
  id: string,
  payload: UpdateStudentPayload,
): Promise<MutateStudentResponse> {
  devLog(`API request: PATCH /api/students/${id}`, payload);
  const res = await requestJson<MutateStudentResponse>(`/api/students/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  devLog(`API response: PATCH /api/students/${id}`, {
    success: res.success,
    message: res.message,
  });
  return res;
}

/**
 * Admin-only: DELETE /api/students/:id
 */
export async function deleteStudent(id: string): Promise<MutateStudentResponse> {
  devLog(`API request: DELETE /api/students/${id}`);
  const res = await requestJson<MutateStudentResponse>(`/api/students/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  devLog(`API response: DELETE /api/students/${id}`, {
    success: res.success,
    message: res.message,
  });
  return res;
}

/**
 * Public: GET /api/public/rooms/:room (safe non-sensitive fields only)
 */
export async function getPublicRoomStudents(
  roomNumber: string,
  signal?: AbortSignal,
): Promise<PublicRoomResponse> {
  devLog(`API request: GET /api/public/rooms/${roomNumber}`);
  const res = await requestJson<PublicRoomResponse>(
    `/api/public/rooms/${encodeURIComponent(roomNumber)}`,
    {
      method: "GET",
      cache: "no-store",
      signal,
    },
  );
  devLog(`API response: GET /api/public/rooms/${roomNumber}`, {
    success: res.success,
    totalStudents: res.totalStudents,
  });
  return res;
}

/**
 * Public/Admin-aware: GET /api/public/students/:id
 */
export async function getPublicOrAdminStudentById(
  studentId: string,
  hints?: { locationType?: string; floor?: string; room?: string },
  signal?: AbortSignal,
): Promise<StudentDetailResponse> {
  const sp = new URLSearchParams();
  if (hints?.locationType) sp.set("locationType", hints.locationType);
  if (hints?.floor) sp.set("floor", hints.floor);
  if (hints?.room) sp.set("room", hints.room);
  const qs = sp.toString();
  const url = qs
    ? `/api/public/students/${encodeURIComponent(studentId)}?${qs}`
    : `/api/public/students/${encodeURIComponent(studentId)}`;

  devLog(`API request: GET ${url}`);
  const res = await requestJson<StudentDetailResponse>(url, {
    method: "GET",
    cache: "no-store",
    signal,
  });
  devLog(`API response: GET ${url}`, {
    success: res.success,
    isAdmin: res.isAdmin,
  });
  return res;
}

export async function uploadStudentPhoto(file: File): Promise<string> {
  if (!IMGBB_API_KEY) {
    const err = new Error(
      "ImgBB API key is missing. Add NEXT_PUBLIC_IMGBB_API_KEY to .env and restart the dev server.",
    );
    devError("ImgBB configuration missing", err);
    throw err;
  }

  devLog("API request: ImgBB photo upload", { fileName: file.name, sizeBytes: file.size });
  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
    method: "POST",
    body: formData,
  });
  const json = await res.json().catch(() => ({}));

  if (!res.ok || !json.success || !json.data?.url) {
    const err = new Error(json?.error?.message ?? "Image upload failed. Please try again.");
    devError("ImgBB photo upload failed", err);
    throw err;
  }

  devLog("API response: ImgBB photo uploaded", { success: true });
  return json.data.url as string;
}

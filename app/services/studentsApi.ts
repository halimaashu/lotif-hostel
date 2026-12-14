export type Student = {
  _id: string;
  department: string;
  fatherName: string;
  floor: string;
  guardianMobile: string;
  guardianName: string;
  locationType: string;
  mobile: string;
  motherName: string;
  name: string;
  photoUrl: string | null;
  rollNumber: string;
  rollType: string;
  room: string;
  semester: string;
  session: string;
  createdAt?: string;
  updatedAt?: string;
};

export type CreateStudentPayload = {
  department: string;
  fatherName: string;
  floor: string;
  guardianMobile: string;
  guardianName: string;
  locationType: string;
  mobile: string;
  motherName: string;
  name: string;
  photoUrl: string | null;
  rollNumber: string;
  rollType: string;
  room: string;
  semester: string;
  session: string;
};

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

export type CreateStudentResponse = {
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

const RAW_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000").replace(/\/+$/, "");
export const API_BASE_URL = RAW_BASE_URL.endsWith("/api") ? RAW_BASE_URL : `${RAW_BASE_URL}/api`;
const IMGBB_API_KEY = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

/**
 * Builds a query string using URLSearchParams, omitting empty or undefined values.
 */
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
      headers: {
        Accept: "application/json",
        ...init?.headers,
      },
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw err;
    }
    throw new ApiRequestError(`Could not reach the backend server at ${API_BASE_URL}.`, {
      isNetworkError: true,
    });
  }

  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      (typeof body?.message === "string" && body.message) ||
      (typeof body?.error === "string" && body.error) ||
      `Request failed with status ${response.status}.`;
    throw new ApiRequestError(message, { status: response.status });
  }

  return body as T;
}

/**
 * GET /api/health
 */
export async function checkApiHealth(signal?: AbortSignal): Promise<HealthResponse> {
  return requestJson<HealthResponse>(`${API_BASE_URL}/health`, {
    method: "GET",
    cache: "no-store",
    signal,
  });
}

/**
 * GET /api/students
 */
export async function getStudents(
  params: StudentsQueryParams = {},
  signal?: AbortSignal,
): Promise<StudentsListResponse> {
  const query = buildStudentsSearchParams(params).toString();
  const url = query ? `${API_BASE_URL}/students?${query}` : `${API_BASE_URL}/students`;

  const res = await requestJson<Partial<StudentsListResponse>>(url, {
    method: "GET",
    cache: "no-store",
    signal,
  });

  const data = Array.isArray(res.data) ? res.data : [];
  const totalStudents = typeof res.totalStudents === "number" ? res.totalStudents : data.length;
  const currentPage = typeof res.currentPage === "number" ? res.currentPage : params.page ?? 1;
  const totalPages = typeof res.totalPages === "number" ? Math.max(1, res.totalPages) : 1;

  return {
    success: res.success ?? true,
    totalStudents,
    currentPage,
    totalPages,
    data,
  };
}

/**
 * POST /api/students
 */
export async function createStudent(payload: CreateStudentPayload): Promise<CreateStudentResponse> {
  return requestJson<CreateStudentResponse>(`${API_BASE_URL}/students`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

/**
 * Resolves a single student by _id and all roommates sharing the same locationType, floor, and room
 * using only the documented GET /api/students endpoint.
 */
export async function getStudentWithRoommates(
  studentId: string,
  hints?: { locationType?: string; floor?: string; room?: string },
  signal?: AbortSignal,
): Promise<{ student: Student | null; roommates: Student[] }> {
  // Fast path: when QR URL includes room hints, one filtered request returns both student & roommates
  if (hints?.room || hints?.locationType || hints?.floor) {
    const hinted = await getStudents(
      {
        locationType: hints.locationType,
        floor: hints.floor,
        room: hints.room,
        limit: 50,
        page: 1,
      },
      signal,
    );
    const match = hinted.data.find((s) => s._id === studentId) ?? null;
    if (match) {
      const roommates = hinted.data.filter(
        (s) =>
          s._id !== match._id &&
          s.locationType === match.locationType &&
          s.floor === match.floor &&
          s.room === match.room,
      );
      return { student: match, roommates };
    }
  }

  // Fallback: paginate through GET /api/students until we find the student
  let page = 1;
  let totalPages = 1;
  let found: Student | null = null;

  while (page <= totalPages && !found) {
    const res = await getStudents({ page, limit: 100 }, signal);
    totalPages = res.totalPages;
    found = res.data.find((s) => s._id === studentId) ?? null;
    page += 1;
  }

  if (!found) {
    return { student: null, roommates: [] };
  }

  const roomRes = await getStudents(
    {
      locationType: found.locationType,
      floor: found.floor,
      room: found.room,
      limit: 50,
      page: 1,
    },
    signal,
  );

  const roommates = roomRes.data.filter(
    (s) =>
      s._id !== found!._id &&
      s.locationType === found!.locationType &&
      s.floor === found!.floor &&
      s.room === found!.room,
  );

  return { student: found, roommates };
}

/**
 * Uploads an optional student photo directly to ImgBB and returns its public URL.
 */
export async function uploadStudentPhoto(file: File): Promise<string> {
  if (!IMGBB_API_KEY) {
    throw new Error(
      "ImgBB API key is missing. Add NEXT_PUBLIC_IMGBB_API_KEY to .env and restart the dev server.",
    );
  }

  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
    method: "POST",
    body: formData,
  });
  const json = await res.json().catch(() => ({}));

  if (!res.ok || !json.success || !json.data?.url) {
    throw new Error(json?.error?.message ?? "Image upload failed. Please try again.");
  }

  return json.data.url as string;
}

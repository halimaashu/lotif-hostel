const SENSITIVE_KEYS = new Set([
  "password",
  "confirmPassword",
  "token",
  "sessionToken",
  "accessToken",
  "refreshToken",
  "cookie",
  "cookies",
  "secret",
  "authorization",
  "mobile",
  "fatherMobile",
  "motherMobile",
  "guardianMobile",
  "birthOrNid",
  "nid",
  "fatherName",
  "motherName",
  "guardianName",
]);

function sanitizeValue(value: unknown, depth = 0): unknown {
  if (depth > 5 || value === null || value === undefined) return value;
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item, depth + 1));
  }
  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_KEYS.has(k)) {
        out[k] = "[REDACTED]";
      } else {
        out[k] = sanitizeValue(v, depth + 1);
      }
    }
    return out;
  }
  return value;
}

export function devLog(label: string, data?: unknown): void {
  if (process.env.NODE_ENV !== "development") return;
  if (data === undefined) {
    console.log(`[DEV] ${label}`);
  } else {
    console.log(`[DEV] ${label}`, sanitizeValue(data));
  }
}

export function devWarn(label: string, data?: unknown): void {
  if (process.env.NODE_ENV !== "development") return;
  if (data === undefined) {
    console.warn(`[DEV WARN] ${label}`);
  } else {
    console.warn(`[DEV WARN] ${label}`, sanitizeValue(data));
  }
}

export function devError(label: string, error: unknown): void {
  if (process.env.NODE_ENV !== "development") return;
  if (error instanceof Error) {
    console.error(`[DEV ERROR] ${label}: ${error.message}`);
  } else {
    console.error(`[DEV ERROR] ${label}`, sanitizeValue(error));
  }
}

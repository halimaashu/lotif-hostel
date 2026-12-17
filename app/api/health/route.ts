import { BACKEND_API_URL, proxyBackendJson } from "@/app/lib/serverApi";

export async function GET() {
  return proxyBackendJson(`${BACKEND_API_URL}/health`, { method: "GET" });
}

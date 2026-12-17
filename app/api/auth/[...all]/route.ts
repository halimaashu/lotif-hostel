import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/app/lib/auth";

export async function GET(request: Request) {
  const { GET: handleGet } = toNextJsHandler(getAuth().handler);
  return handleGet(request);
}

export async function POST(request: Request) {
  const { POST: handlePost } = toNextJsHandler(getAuth().handler);
  return handlePost(request);
}

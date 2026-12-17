"use client";

import { useEffect, useRef } from "react";
import { useSession } from "@/app/lib/auth-client";
import { devLog } from "@/app/lib/devLogger";

export default function AuthLogger() {
  const { data: session } = useSession();
  const lastLoggedRef = useRef<string | null>(null);

  useEffect(() => {
    const user = session?.user as
      | { id: string; name?: string; email?: string; role?: string }
      | undefined;

    if (!user) {
      lastLoggedRef.current = null;
      return;
    }

    const signature = `${user.id}:${user.role ?? "student"}`;
    if (lastLoggedRef.current === signature) return;
    lastLoggedRef.current = signature;

    devLog("Authenticated user", {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role ?? "student",
    });
  }, [session]);

  return null;
}

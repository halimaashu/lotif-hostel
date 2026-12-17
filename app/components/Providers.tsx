"use client";

import AuthLogger from "@/app/components/AuthLogger";
import { LanguageProvider } from "@/app/context/LanguageContext";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider>
      <AuthLogger />
      {children}
    </LanguageProvider>
  );
}

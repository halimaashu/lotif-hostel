"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, ShieldCheck } from "@gravity-ui/icons";
import Footer from "@/app/components/Footer";
import Navbar from "@/app/components/Navbar";
import { useLanguage } from "@/app/context/LanguageContext";
import { signIn } from "@/app/lib/auth-client";
import { devError, devLog } from "@/app/lib/devLogger";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { language } = useLanguage();
  const isBn = language === "bn";

  const rawNext = searchParams.get("next") ?? "";
  const safeNext =
    rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/students";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError(
        isBn ? "ইমেইল এবং পাসওয়ার্ড দিন।" : "Please enter your email and password.",
      );
      return;
    }

    devLog("Login form submitted", { email: trimmedEmail });
    setLoading(true);

    try {
      const res = await signIn.email({
        email: trimmedEmail,
        password,
      });

      if (res.error) {
        devError("Login failed", res.error);
        setError(
          res.error.message ??
            (isBn ? "লগইন করা যায়নি। তথ্য যাচাই করুন।" : "Invalid email or password."),
        );
        return;
      }

      const user = res.data?.user as
        | { id?: string; name?: string; email?: string; role?: string }
        | undefined;
      const role = user?.role ?? "student";
      devLog("Login succeeded", {
        user: user ? { id: user.id, name: user.name, email: user.email, role } : null,
      });

      router.push(role === "admin" ? safeNext : "/");
      router.refresh();
    } catch (err) {
      devError("Login request error", err);
      setError(isBn ? "সার্ভারের সাথে সংযোগ করা যায়নি।" : "Could not connect to auth server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex max-w-[1280px] items-center justify-center px-4 py-14 md:px-8">
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-black/10 bg-white shadow-lg">
        <div className="bg-[#111342] p-6 text-white">
          <div className="flex items-center gap-2.5 text-sky-300">
            <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-white p-0.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.jpeg" alt="DGPI Logo" className="h-full w-full rounded-full object-contain" />
            </span>
            <span className="text-xs font-semibold uppercase tracking-[0.18em]">
              {isBn ? "লতিফ ছাত্রাবাস অ্যাকাউন্ট" : "LATIF HOSTEL ACCOUNT"}
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-bold">
            {isBn ? "অ্যাকাউন্টে লগইন করুন" : "Sign in to your account"}
          </h1>
          <p className="mt-1 text-xs text-slate-200/80">
            {isBn
              ? "শিক্ষার্থী বা অ্যাডমিন হিসেবে ইমেইল ও পাসওয়ার্ড দিয়ে প্রবেশ করুন।"
              : "Sign in with your email and password as a student or admin."}
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 p-6">
          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
            >
              {error}
            </div>
          )}

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              {isBn ? "ইমেইল" : "Email"}
            </span>
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-slate-900 outline-none transition focus:border-[#23257A] focus:bg-white focus:ring-2 focus:ring-[#23257A]/20"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700">
              {isBn ? "পাসওয়ার্ড" : "Password"}
            </span>
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-slate-900 outline-none transition focus:border-[#23257A] focus:bg-white focus:ring-2 focus:ring-[#23257A]/20"
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#23257A] px-5 text-sm font-semibold text-white transition hover:bg-[#191B5C] disabled:opacity-60"
          >
            {loading
              ? isBn
                ? "লগইন হচ্ছে..."
                : "Signing in..."
              : isBn
                ? "লগইন করুন"
                : "Sign In"}
            <ArrowRight width={16} height={16} />
          </button>

          <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-600">
            <span>{isBn ? "নতুন অ্যাকাউন্ট খুলতে চান?" : "Need a student account?"}</span>
            <Link href="/signup" className="font-semibold text-[#23257A] hover:underline">
              {isBn ? "সাইনআপ করুন" : "Create Account"}
            </Link>
          </div>

          <div className="flex items-start gap-2 rounded-2xl bg-slate-50 p-3 text-[11px] text-slate-500">
            <ShieldCheck width={15} height={15} className="mt-0.5 shrink-0 text-[#23257A]" />
            <span>
              {isBn
                ? "নতুন সাইনআপে ডিফল্ট রোল 'student' থাকে। শিক্ষার্থী তালিকা ও প্রাইভেট তথ্য শুধুমাত্র অ্যাডমিন দেখতে পারেন।"
                : "New accounts default to the 'student' role. Student management and private details are restricted to admins."}
            </span>
          </div>
        </form>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900">
      <Navbar />
      <Suspense
        fallback={
          <div className="mx-auto max-w-[1280px] px-4 py-16 text-center text-sm text-slate-500">
            Loading...
          </div>
        }
      >
        <LoginFormContent />
      </Suspense>
      <Footer />
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ShieldCheck } from "@gravity-ui/icons";
import Footer from "@/app/components/Footer";
import Navbar from "@/app/components/Navbar";
import { useLanguage } from "@/app/context/LanguageContext";
import { signUp } from "@/app/lib/auth-client";
import { devError, devLog } from "@/app/lib/devLogger";

export default function SignupPage() {
  const router = useRouter();
  const { language } = useLanguage();
  const isBn = language === "bn";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setError(isBn ? "আপনার পূর্ণ নাম লিখুন।" : "Please enter your full name.");
      return;
    }
    if (!trimmedEmail || password.length < 8) {
      setError(
        isBn
          ? "সঠিক ইমেইল এবং কমপক্ষে 8 অক্ষরের পাসওয়ার্ড দিন।"
          : "Enter a valid email and a password with at least 8 characters.",
      );
      return;
    }

    devLog("Signup form submitted", {
      name: trimmedName,
      email: trimmedEmail,
      defaultRole: "student",
    });
    setLoading(true);

    try {
      const res = await signUp.email({
        name: trimmedName,
        email: trimmedEmail,
        password,
      });

      if (res.error) {
        devError("Signup failed", res.error);
        setError(
          res.error.message ??
            (isBn ? "সাইনআপ করা যায়নি।" : "Could not create your account."),
        );
        return;
      }

      const user = res.data?.user as
        | { id?: string; name?: string; email?: string; role?: string }
        | undefined;
      devLog("Signup succeeded", {
        user: user
          ? { id: user.id, name: user.name, email: user.email, role: user.role ?? "student" }
          : null,
      });

      router.push("/");
      router.refresh();
    } catch (err) {
      devError("Signup request error", err);
      setError(isBn ? "সার্ভারের সাথে সংযোগ করা যায়নি।" : "Could not connect to auth server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900">
      <Navbar />

      <main className="mx-auto flex max-w-[1280px] items-center justify-center px-4 py-14 md:px-8">
        <div className="w-full max-w-md overflow-hidden rounded-3xl border border-black/10 bg-white shadow-lg">
          <div className="bg-[#111342] p-6 text-white">
            <div className="flex items-center gap-2.5 text-sky-300">
              <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-white p-0.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo.jpeg" alt="DGPI Logo" className="h-full w-full rounded-full object-contain" />
              </span>
              <span className="text-xs font-semibold uppercase tracking-[0.18em]">
                {isBn ? "শিক্ষার্থী রেজিস্ট্রেশন" : "STUDENT ACCOUNT"}
              </span>
            </div>
            <h1 className="mt-3 text-2xl font-bold">
              {isBn ? "নতুন অ্যাকাউন্ট তৈরি করুন" : "Create your account"}
            </h1>
            <p className="mt-1 text-xs text-slate-200/80">
              {isBn
                ? "ডিফল্ট রোল 'student' হিসেবে অ্যাকাউন্ট তৈরি হবে।"
                : "Accounts are created with the default 'student' role."}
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
                {isBn ? "পূর্ণ নাম" : "Full Name"}
              </span>
              <input
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isBn ? "যেমন: মো. আশিকুর রহমান" : "e.g. MD. Ashikur Rahman"}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-slate-900 outline-none transition focus:border-[#23257A] focus:bg-white focus:ring-2 focus:ring-[#23257A]/20"
              />
            </label>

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
                {isBn ? "পাসওয়ার্ড (কমপক্ষে 8 অক্ষর)" : "Password (min 8 characters)"}
              </span>
              <input
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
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
                  ? "তৈরি হচ্ছে..."
                  : "Creating account..."
                : isBn
                  ? "সাইনআপ করুন"
                  : "Sign Up"}
              <ArrowRight width={16} height={16} />
            </button>

            <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-600">
              <span>{isBn ? "আগেই অ্যাকাউন্ট আছে?" : "Already have an account?"}</span>
              <Link href="/login" className="font-semibold text-[#23257A] hover:underline">
                {isBn ? "লগইন করুন" : "Sign In"}
              </Link>
            </div>

            <div className="flex items-start gap-2 rounded-2xl bg-slate-50 p-3 text-[11px] text-slate-500">
              <ShieldCheck width={15} height={15} className="mt-0.5 shrink-0 text-[#23257A]" />
              <span>
                {isBn
                  ? "আপনার নিরাপত্তার জন্য পাসওয়ার্ড কখনো লগ বা প্রদর্শন করা হয় না।"
                  : "For your security, passwords are never logged or exposed."}
              </span>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}

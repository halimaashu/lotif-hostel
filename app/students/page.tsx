import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Lock } from "@gravity-ui/icons";
import AdminStudentsClient from "@/app/components/AdminStudentsClient";
import Footer from "@/app/components/Footer";
import Navbar from "@/app/components/Navbar";
import { getServerSession } from "@/app/lib/serverApi";

export const dynamic = "force-dynamic";

export default async function StudentsPage() {
  const session = await getServerSession();

  if (!session?.user) {
    redirect("/login?next=/students");
  }

  const role = (session.user as { role?: string }).role;
  if (role !== "admin") {
    return (
      <div className="min-h-screen bg-slate-50/70 text-slate-900">
        <Navbar />
        <main className="mx-auto flex max-w-[720px] flex-col items-center justify-center px-4 py-20 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-3xl bg-[#EEF0FB] text-[#23257A] ring-1 ring-[#23257A]/20">
            <Lock width={28} height={28} />
          </span>
          <h1 className="mt-5 text-2xl font-bold text-slate-900">
            Administrator Access Required
          </h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
            Only authenticated hostel administrators can search, view, edit, or delete complete
            student records.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className="rounded-full bg-[#23257A] px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-[#191B5C]"
            >
              Back to Home
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/40 text-slate-900">
      <Navbar />
      <Suspense
        fallback={
          <div className="mx-auto max-w-[1280px] px-4 py-16 text-center text-sm text-slate-500">
            Loading admin dashboard...
          </div>
        }
      >
        <AdminStudentsClient />
      </Suspense>
      <Footer />
    </div>
  );
}

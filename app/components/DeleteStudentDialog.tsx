"use client";

import { useEffect, useState } from "react";
import { TrashBin, Xmark } from "@gravity-ui/icons";
import { copy } from "@/app/content/copy";
import { useLanguage } from "@/app/context/LanguageContext";
import { devError } from "@/app/lib/devLogger";
import { deleteStudent, type Student } from "@/app/services/studentsApi";

type DeleteStudentDialogProps = {
  student: Student | null;
  onClose: () => void;
  onDeleted: (deletedName: string) => void;
};

export default function DeleteStudentDialog({
  student,
  onClose,
  onDeleted,
}: DeleteStudentDialogProps) {
  const { language } = useLanguage();
  const isBn = language === "bn";
  const t = copy[language];

  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
  }, [student]);

  useEffect(() => {
    if (!student) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !deleting) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [student, deleting, onClose]);

  if (!student) return null;

  async function handleConfirmDelete() {
    if (!student) return;
    setDeleting(true);
    setError(null);
    try {
      await deleteStudent(student._id);
      onDeleted(student.name);
      onClose();
    } catch (err) {
      devError("Delete student failed", err);
      setError(
        err instanceof Error
          ? err.message
          : isBn
            ? "শিক্ষার্থীর তথ্য মুছে ফেলা যায়নি।"
            : "Could not delete student record.",
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      role="alertdialog"
      aria-modal="true"
      aria-label={isBn ? "শিক্ষার্থী ডিলিট নিশ্চিতকরণ" : "Confirm student deletion"}
      onClick={() => !deleting && onClose()}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-3xl border border-black/10 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-red-600">
              <TrashBin width={20} height={20} />
            </span>
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                {isBn ? "শিক্ষার্থী ডিলিট করবেন?" : "Delete student record?"}
              </h3>
              <p className="text-xs text-slate-500">
                {isBn ? "এই কাজটি ফিরিয়ে আনা যাবে না।" : "This action cannot be undone."}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={deleting}
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <Xmark width={16} height={16} />
          </button>
        </div>

        <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm">
          <p className="font-semibold text-slate-900">{student.name}</p>
          <p className="num mt-0.5 text-xs text-slate-600">
            Roll: {student.rollNumber} • {t.directory.card.room}: {student.room}
          </p>
        </div>

        {error && (
          <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </p>
        )}

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={deleting}
            onClick={onClose}
            className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            {isBn ? "বাতিল" : "Cancel"}
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={handleConfirmDelete}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-red-600 px-5 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
          >
            <TrashBin width={14} height={14} />
            {deleting
              ? isBn
                ? "মুছে ফেলা হচ্ছে..."
                : "Deleting..."
              : isBn
                ? "হ্যাঁ, ডিলিট করুন"
                : "Yes, Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

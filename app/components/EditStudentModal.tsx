"use client";

import { useEffect, useMemo, useState } from "react";
import { Xmark } from "@gravity-ui/icons";
import PhotoCaptureField from "@/app/components/PhotoCaptureField";
import { devError, devWarn } from "@/app/lib/devLogger";
import {
  BLOOD_GROUP_OPTIONS,
  FLOOR_OPTIONS,
  ROLL_TYPE_OPTIONS,
  SEMESTER_OPTIONS,
  SESSION_OPTIONS,
  SHIFT_OPTIONS,
  TECHNOLOGY_OPTIONS,
  getBlockOptionsForFloor,
  localizeOptions,
  normalizeTechnologyId,
} from "@/app/lib/hostelConfig";
import {
  isDuplicateRollError,
  validateStudentForm,
  type StudentFormErrors,
  type StudentFormValues,
} from "@/app/lib/studentValidation";
import {
  updateStudent,
  uploadStudentPhoto,
  type Student,
  type UpdateStudentPayload,
} from "@/app/services/studentsApi";

const EN_SESSIONS = localizeOptions(SESSION_OPTIONS, "en");
const EN_SEMESTERS = localizeOptions(SEMESTER_OPTIONS, "en");
const EN_SHIFTS = localizeOptions(SHIFT_OPTIONS, "en");
const EN_BLOOD_GROUPS = localizeOptions(BLOOD_GROUP_OPTIONS, "en");
const EN_TECHNOLOGIES = localizeOptions(TECHNOLOGY_OPTIONS, "en");
const EN_ROLL_TYPES = localizeOptions(ROLL_TYPE_OPTIONS, "en");
const EN_FLOORS = localizeOptions(FLOOR_OPTIONS, "en");

function toFormValues(student: Student): StudentFormValues {
  return {
    name: student.name ?? "",
    session: student.session ?? "",
    department: normalizeTechnologyId(student.department ?? ""),
    semester: student.semester ?? "",
    shift: student.shift ?? "",
    bloodGroup: student.bloodGroup ?? "",
    birthOrNid: student.birthOrNid ?? "",
    rollType: student.rollType || "board",
    rollNumber: student.rollNumber ?? "",
    locationType: student.locationType ?? "",
    floor: student.floor ?? "",
    room: student.room ?? "",
    mobile: student.mobile ?? "",
    emergencyMobile: student.emergencyMobile ?? "",
    fatherName: student.fatherName ?? "",
    fatherMobile: student.fatherMobile ?? "",
    motherName: student.motherName ?? "",
    motherMobile: student.motherMobile ?? "",
    guardianName: student.guardianName ?? "",
    guardianMobile: student.guardianMobile ?? "",
  };
}

type EditStudentModalProps = {
  student: Student | null;
  onClose: () => void;
  onSaved: (updatedName: string) => void;
};

export default function EditStudentModal({ student, onClose, onSaved }: EditStudentModalProps) {
  const [values, setValues] = useState<StudentFormValues>(() =>
    student ? toFormValues(student) : toFormValues({} as Student),
  );
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [existingPhotoUrl, setExistingPhotoUrl] = useState<string | null>(student?.photoUrl ?? null);
  const [errors, setErrors] = useState<StudentFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitLabel, setSubmitLabel] = useState("Save Changes");
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!student) return;
    setValues(toFormValues(student));
    setPhoto(null);
    setExistingPhotoUrl(student.photoUrl ?? null);
    setErrors({});
    setSubmitError(null);
  }, [student]);

  useEffect(() => {
    if (!photo) {
      setPhotoPreview(existingPhotoUrl);
      return;
    }
    const url = URL.createObjectURL(photo);
    setPhotoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo, existingPhotoUrl]);

  useEffect(() => {
    if (!student) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [student, submitting, onClose]);

  const blockOptions = useMemo(
    () => (values.floor ? localizeOptions(getBlockOptionsForFloor(values.floor), "en") : []),
    [values.floor],
  );

  if (!student) return null;

  function set<K extends keyof StudentFormValues>(key: K, value: StudentFormValues[K]) {
    setValues((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "floor") {
        const validIds = new Set(getBlockOptionsForFloor(value).map((opt) => opt.id));
        if (!validIds.has(prev.locationType)) {
          next.locationType = "";
        }
      }
      return next;
    });
    setErrors((prev) => ({
      ...prev,
      [key]: undefined,
      ...(key === "rollType" ? { rollNumber: undefined } : {}),
    }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!student) return;

    const found = validateStudentForm(values, photo);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      devWarn("Edit student validation failed", { invalidFields: Object.keys(found) });
      return;
    }

    setSubmitError(null);
    setSubmitting(true);

    try {
      let nextPhotoUrl: string | null = existingPhotoUrl;
      if (photo) {
        setSubmitLabel("Uploading photo...");
        try {
          nextPhotoUrl = await uploadStudentPhoto(photo);
        } catch (err) {
          const message = err instanceof Error ? err.message : "Image upload failed.";
          setErrors((prev) => ({ ...prev, photo: message }));
          devError("Edit photo upload failed", err);
          return;
        }
      }

      const payload: UpdateStudentPayload = {
        name: values.name.trim(),
        session: values.session,
        department: values.department,
        semester: values.semester,
        shift: values.shift,
        bloodGroup: values.bloodGroup,
        birthOrNid: values.birthOrNid.replace(/[\s-]/g, ""),
        rollType: values.rollType,
        rollNumber: values.rollNumber.trim(),
        locationType: values.locationType,
        floor: values.floor,
        room: values.room.trim(),
        mobile: values.mobile.trim(),
        emergencyMobile: values.emergencyMobile.trim(),
        fatherName: values.fatherName.trim(),
        fatherMobile: values.fatherMobile.trim(),
        motherName: values.motherName.trim(),
        motherMobile: values.motherMobile.trim(),
        guardianName: values.guardianName.trim(),
        guardianMobile: values.guardianMobile.trim(),
        photoUrl: nextPhotoUrl,
      };

      setSubmitLabel("Updating...");
      await updateStudent(student._id, payload);
      onSaved(payload.name ?? student.name);
      onClose();
    } catch (err) {
      devError("Update student failed", err);
      const message = err instanceof Error ? err.message : "Could not update student.";
      if (isDuplicateRollError(err, message)) {
        setErrors((prev) => ({
          ...prev,
          rollNumber: "This roll number is already registered.",
        }));
      }
      setSubmitError(message);
    } finally {
      setSubmitting(false);
      setSubmitLabel("Save Changes");
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Edit ${student.name}`}
      onClick={() => !submitting && onClose()}
    >
      <div
        lang="en"
        style={{ fontFamily: "var(--font-en), sans-serif" }}
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-black/10 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 bg-[#111342] px-6 py-4 text-white">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-sky-300">
              Admin Edit Student
            </p>
            <h3 className="text-lg font-semibold">{student.name}</h3>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 items-center justify-center rounded-full text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <Xmark width={18} height={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex-1 space-y-5 overflow-y-auto p-6">
          {submitError && (
            <div
              role="alert"
              className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
            >
              {submitError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FieldInput
              label="Full Name"
              required
              value={values.name}
              onChange={(v) => set("name", v)}
              error={errors.name}
            />
            <FieldInput
              label="Mobile Number"
              required
              type="tel"
              value={values.mobile}
              onChange={(v) => set("mobile", v)}
              error={errors.mobile}
            />
            <FieldSelect
              label="Session"
              required
              value={values.session}
              onChange={(v) => set("session", v)}
              options={EN_SESSIONS}
              error={errors.session}
            />
            <FieldSelect
              label="Semester"
              required
              value={values.semester}
              onChange={(v) => set("semester", v)}
              options={EN_SEMESTERS}
              error={errors.semester}
            />
            <FieldSelect
              label="Shift"
              required
              value={values.shift}
              onChange={(v) => set("shift", v)}
              options={EN_SHIFTS}
              error={errors.shift}
            />
            <FieldSelect
              label="Blood Group"
              required
              value={values.bloodGroup}
              onChange={(v) => set("bloodGroup", v)}
              options={EN_BLOOD_GROUPS}
              error={errors.bloodGroup}
            />
            <div className="sm:col-span-2">
              <FieldSelect
                label="Technology"
                required
                value={values.department}
                onChange={(v) => set("department", v)}
                options={EN_TECHNOLOGIES}
                error={errors.department}
              />
            </div>
            <FieldSelect
              label="Roll Type"
              required
              value={values.rollType}
              onChange={(v) => set("rollType", v)}
              options={EN_ROLL_TYPES}
              error={errors.rollType}
            />
            <FieldInput
              label={values.rollType === "board" ? "Board Roll" : "Class Roll"}
              required
              value={values.rollNumber}
              onChange={(v) => set("rollNumber", v)}
              error={errors.rollNumber}
            />
            <FieldInput
              label="Student Emergency Mobile Number"
              type="tel"
              value={values.emergencyMobile}
              onChange={(v) => set("emergencyMobile", v)}
              error={errors.emergencyMobile}
              placeholder="Optional (01712345678)"
            />
            <FieldInput
              label="Birth Registration / NID Number"
              value={values.birthOrNid}
              onChange={(v) => set("birthOrNid", v)}
              error={errors.birthOrNid}
              placeholder="Optional (10–17 digits)"
            />
          </div>

          <div className="border-t border-slate-100 pt-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Photo
            </p>
            <PhotoCaptureField
              photo={photo}
              photoPreview={photoPreview}
              error={errors.photo}
              onChange={(file) => {
                if (!file) {
                  setPhoto(null);
                  setExistingPhotoUrl(null);
                } else {
                  setPhoto(file);
                }
                setErrors((p) => ({ ...p, photo: undefined }));
              }}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3">
            <FieldSelect
              label="Floor"
              required
              value={values.floor}
              onChange={(v) => set("floor", v)}
              options={EN_FLOORS}
              error={errors.floor}
            />
            <FieldSelect
              label="Block"
              required
              disabled={!values.floor}
              value={values.locationType}
              onChange={(v) => set("locationType", v)}
              options={blockOptions}
              error={errors.locationType}
            />
            <FieldInput
              label="Room Number"
              required
              value={values.room}
              onChange={(v) => set("room", v)}
              error={errors.room}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
            <FieldInput
              label="Father's Name"
              value={values.fatherName}
              onChange={(v) => set("fatherName", v)}
              error={errors.fatherName}
              placeholder="Optional"
            />
            <FieldInput
              label="Father's Mobile"
              type="tel"
              value={values.fatherMobile}
              onChange={(v) => set("fatherMobile", v)}
              error={errors.fatherMobile}
              placeholder="Optional"
            />
            <FieldInput
              label="Mother's Name"
              value={values.motherName}
              onChange={(v) => set("motherName", v)}
              error={errors.motherName}
              placeholder="Optional"
            />
            <FieldInput
              label="Mother's Mobile"
              type="tel"
              value={values.motherMobile}
              onChange={(v) => set("motherMobile", v)}
              error={errors.motherMobile}
              placeholder="Optional"
            />
            <FieldInput
              label="Guardian's Name"
              value={values.guardianName}
              onChange={(v) => set("guardianName", v)}
              error={errors.guardianName}
              placeholder="Optional"
            />
            <FieldInput
              label="Guardian's Mobile"
              type="tel"
              value={values.guardianMobile}
              onChange={(v) => set("guardianMobile", v)}
              error={errors.guardianMobile}
              placeholder="Optional"
            />
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="rounded-full border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-[#23257A] px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-[#191B5C] disabled:opacity-60"
            >
              {submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function FieldInput({
  label,
  value,
  onChange,
  error,
  required,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  required?: boolean;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-xs font-semibold text-slate-700">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`h-10 rounded-xl border px-3 text-sm text-slate-900 outline-none transition ${
          error
            ? "border-red-400 bg-red-50/40 focus:border-red-500"
            : "border-slate-200 bg-slate-50/70 focus:border-[#23257A] focus:bg-white"
        }`}
      />
      {error && <span className="text-[11px] text-red-600">{error}</span>}
    </label>
  );
}

function FieldSelect({
  label,
  value,
  onChange,
  options,
  error,
  required,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { id: string; label: string }[];
  error?: string;
  required?: boolean;
  disabled?: boolean;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-xs font-semibold text-slate-700">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </span>
      <select
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className={`h-10 rounded-xl border px-3 text-sm text-slate-900 outline-none transition disabled:opacity-50 ${
          error
            ? "border-red-400 bg-red-50/40 focus:border-red-500"
            : "border-slate-200 bg-slate-50/70 focus:border-[#23257A] focus:bg-white"
        }`}
      >
        <option value="">Select {label.toLowerCase()}</option>
        {options.map((opt) => (
          <option key={opt.id} value={opt.id}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <span className="text-[11px] text-red-600">{error}</span>}
    </label>
  );
}

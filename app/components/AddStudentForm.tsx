"use client";

import { useEffect, useMemo, useState } from "react";
import { Button, Input, Label, ListBox, Select, TextField } from "@heroui/react";
import PhotoCaptureField from "@/app/components/PhotoCaptureField";
import { devError, devLog, devWarn } from "@/app/lib/devLogger";
import {
  BLOOD_GROUP_OPTIONS,
  FLOOR_OPTIONS,
  ROLL_TYPE_OPTIONS,
  SEMESTER_OPTIONS,
  SESSION_OPTIONS,
  SHIFT_OPTIONS,
  TECHNOLOGY_OPTIONS,
  formatFloorLabel,
  getBlockOptionsForFloor,
  getInitials,
  getLocationLabel,
  getSemesterLabel,
  getShiftLabel,
  getTechnologyLabel,
  localizeOptions,
} from "@/app/lib/hostelConfig";
import {
  isDuplicateRollError,
  validateStudentForm,
  type StudentFormErrors,
  type StudentFormValues,
} from "@/app/lib/studentValidation";
import {
  createStudent,
  uploadStudentPhoto,
  type CreateStudentPayload,
  type Student,
} from "@/app/services/studentsApi";

type Option = { id: string; label: string };

type FormValues = StudentFormValues;
type FormErrors = StudentFormErrors;

const INITIAL: FormValues = {
  name: "",
  session: "",
  department: "",
  semester: "",
  shift: "",
  bloodGroup: "",
  birthOrNid: "",
  rollType: "board",
  rollNumber: "",
  locationType: "",
  floor: "",
  room: "",
  mobile: "",
  emergencyMobile: "",
  fatherName: "",
  fatherMobile: "",
  motherName: "",
  motherMobile: "",
  guardianName: "",
  guardianMobile: "",
};

const REQUIRED_KEYS: (keyof FormValues)[] = [
  "name",
  "mobile",
  "emergencyMobile",
  "session",
  "department",
  "semester",
  "shift",
  "bloodGroup",
  "rollNumber",
  "locationType",
  "floor",
  "room",
];

function ErrorText({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1 text-xs text-red-600">
      {message}
    </p>
  );
}

type TextProps = {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  placeholder?: string;
  required?: boolean;
  type?: string;
};

function TextInput({
  label,
  value,
  onChange,
  error,
  placeholder,
  required,
  type = "text",
}: TextProps) {
  return (
    <div className="flex flex-col">
      <TextField value={value} onChange={onChange} isInvalid={!!error} type={type}>
        <Label>
          {label}
          {required && <span className="text-red-500"> *</span>}
        </Label>
        <Input placeholder={placeholder} />
      </TextField>
      <ErrorText message={error} />
    </div>
  );
}

type SelectProps = {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: Option[];
  error?: string;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
};

function SelectInput({
  label,
  value,
  onChange,
  options,
  error,
  placeholder,
  disabled,
  required,
}: SelectProps) {
  return (
    <div className="flex flex-col">
      <Select
        value={value || null}
        onChange={(key) => onChange(key ? String(key) : "")}
        isDisabled={disabled}
        isInvalid={!!error}
        placeholder={placeholder ?? `Select ${label.toLowerCase()}`}
      >
        <Label>
          {label}
          {required && <span className="text-red-500"> *</span>}
        </Label>
        <Select.Trigger>
          <Select.Value />
          <Select.Indicator />
        </Select.Trigger>
        <Select.Popover>
          <ListBox>
            {options.map((o) => (
              <ListBox.Item key={o.id} id={o.id} textValue={o.label}>
                {o.label}
                <ListBox.ItemIndicator />
              </ListBox.Item>
            ))}
          </ListBox>
        </Select.Popover>
      </Select>
      <ErrorText message={error} />
    </div>
  );
}

function FormSection({
  step,
  title,
  hint,
  children,
}: {
  step: string;
  title: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-black/10 bg-white p-5 shadow-sm md:p-7">
      <div className="mb-5 flex items-start gap-3">
        <span className="num flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#23257A] text-xs font-bold text-white">
          {step}
        </span>
        <div>
          <h3 className="text-lg font-semibold leading-tight text-slate-900">{title}</h3>
          <p className="text-sm text-slate-500">{hint}</p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-x-4 gap-y-5 md:grid-cols-2">{children}</div>
    </section>
  );
}

function PreviewRow({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-dashed border-black/10 py-2 text-sm last:border-0">
      <span className="text-slate-500">{label}</span>
      <span className={`num text-right font-medium ${value ? "text-slate-900" : "text-slate-400"}`}>
        {value || "—"}
      </span>
    </div>
  );
}

const EN_SESSIONS = localizeOptions(SESSION_OPTIONS, "en");
const EN_SEMESTERS = localizeOptions(SEMESTER_OPTIONS, "en");
const EN_SHIFTS = localizeOptions(SHIFT_OPTIONS, "en");
const EN_BLOOD_GROUPS = localizeOptions(BLOOD_GROUP_OPTIONS, "en");
const EN_TECHNOLOGIES = localizeOptions(TECHNOLOGY_OPTIONS, "en");
const EN_ROLL_TYPES = localizeOptions(ROLL_TYPE_OPTIONS, "en");
const EN_FLOORS = localizeOptions(FLOOR_OPTIONS, "en");

type AddStudentFormProps = {
  onStudentCreated?: (student?: Student) => void;
};

export default function AddStudentForm({ onStudentCreated }: AddStudentFormProps) {
  const [values, setValues] = useState<FormValues>(INITIAL);
  const [photo, setPhoto] = useState<File | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitLabel, setSubmitLabel] = useState("Add Student");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!photo) {
      setPhotoPreview(null);
      return;
    }
    const url = URL.createObjectURL(photo);
    setPhotoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  const filled = REQUIRED_KEYS.filter((k) => String(values[k]).trim() !== "").length;
  const progress = Math.round((filled / REQUIRED_KEYS.length) * 100);
  const initials = getInitials(values.name);
  const techLabel = values.department ? getTechnologyLabel(values.department, "en", true) : "";

  const blockOptions = useMemo(
    () => (values.floor ? localizeOptions(getBlockOptionsForFloor(values.floor), "en") : []),
    [values.floor],
  );

  function set<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setSuccess(false);
    setValues((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "floor") {
        const validBlockIds = new Set(getBlockOptionsForFloor(value).map((opt) => opt.id));
        if (!validBlockIds.has(prev.locationType)) {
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

    const found = validateStudentForm(values, photo);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      devWarn("Student form validation failed", { invalidFields: Object.keys(found) });
      requestAnimationFrame(() => {
        document
          .querySelector('#add-student [role="alert"]')
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
      return;
    }

    devLog("Student form submitted", {
      name: values.name.trim(),
      session: values.session,
      technology: values.department,
      semester: values.semester,
      shift: values.shift,
      bloodGroup: values.bloodGroup || null,
      rollType: values.rollType,
      rollNumber: values.rollNumber.trim(),
      locationType: values.locationType,
      floor: values.floor,
      room: values.room.trim(),
      hasEmergencyMobile: Boolean(values.emergencyMobile.trim()),
      hasBirthOrNid: Boolean(values.birthOrNid.trim()),
      hasPhoto: Boolean(photo),
    });

    setSubmitError(null);
    setSubmitting(true);

    try {
      let photoUrl: string | null = null;
      if (photo) {
        setSubmitLabel("Uploading photo...");
        try {
          photoUrl = await uploadStudentPhoto(photo);
        } catch (err) {
          const message = err instanceof Error ? err.message : "Image upload failed.";
          setErrors((prev) => ({ ...prev, photo: message }));
          devError("Student photo upload failed", err);
          return;
        }
      }

      const payload: CreateStudentPayload = {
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
        photoUrl,
      };

      if (process.env.NODE_ENV === "development") {
        console.log("[AddStudentForm] Student submit payload:", payload);
      }

      setSubmitLabel("Saving student...");
      const res = await createStudent(payload);

      setValues(INITIAL);
      setPhoto(null);
      setErrors({});
      setSuccess(true);
      onStudentCreated?.(res.data);
    } catch (err) {
      devError("Student registration failed", err);
      const message = err instanceof Error ? err.message : "Could not save the student.";
      const isDuplicateRoll = isDuplicateRollError(err, message);
      if (isDuplicateRoll) {
        setErrors((prev) => ({
          ...prev,
          rollNumber: "This roll number is already registered. Please enter a unique roll number.",
        }));
      }
      setSubmitError(message);
    } finally {
      setSubmitting(false);
      setSubmitLabel("Add Student");
    }
  }

  function handleReset() {
    setValues(INITIAL);
    setPhoto(null);
    setErrors({});
    setSuccess(false);
    setSubmitError(null);
  }

  return (
    <section
      id="add-student"
      lang="en"
      style={{ fontFamily: "var(--font-en), sans-serif" }}
      className="scroll-mt-20 border-b border-black/10 bg-slate-50/80 px-4 py-12 md:px-8"
    >
      <div className="mx-auto w-full max-w-[1280px]">
        <div className="mb-8 max-w-2xl">
          <span className="text-xs font-semibold tracking-[0.2em] text-[#23257A]">
            ADMIN / NEW STUDENT
          </span>
          <h2 className="mt-2 text-3xl font-semibold leading-tight text-slate-900 sm:text-4xl">
            Add a new <span className="text-[#23257A]">Student</span>
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Always stored in English for consistent database records. Fields marked{" "}
            <span className="text-red-500">*</span> are required.
          </p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
            {success && (
              <div
                role="status"
                className="flex items-start gap-3 rounded-2xl border border-[#23257A]/25 bg-[#EEF0FB] p-4 text-sm text-[#111342]"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#23257A] text-xs text-white">
                  ✓
                </span>
                <div>
                  <p className="font-semibold">Student added successfully</p>
                  <p className="text-[#23257A]">
                    The form is cleared and the student list below has been refreshed.
                  </p>
                </div>
              </div>
            )}

            {submitError && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-800"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-600 text-xs text-white">
                  !
                </span>
                <div>
                  <p className="font-semibold">Could not save the student</p>
                  <p>{submitError}</p>
                </div>
              </div>
            )}

            <FormSection
  step="1"
  title="Student information"
  hint="Basic details, shift, technology, and optional ID"
>
  <div className="md:col-span-2">
    <TextInput
      label="Full Name"
      required
      value={values.name}
      onChange={(v) => set("name", v)}
      error={errors.name}
      placeholder="e.g. MD. Ashikur Rahman"
    />
  </div>
  <TextInput
    label="Mobile Number"
    required
    value={values.mobile}
    onChange={(v) => set("mobile", v)}
    error={errors.mobile}
    placeholder="01712345678"
    type="tel"
  />
  <TextInput
    label="Emergency Mobile Number"
    required
    value={values.emergencyMobile}
    onChange={(v) => set("emergencyMobile", v)}
    error={errors.emergencyMobile}
    placeholder="01712345678"
    type="tel"
  />
  <SelectInput
    label="Session"
    required
    value={values.session}
    onChange={(v) => set("session", v)}
    options={EN_SESSIONS}
    error={errors.session}
  />
  <SelectInput
    label="Semester"
    required
    value={values.semester}
    onChange={(v) => set("semester", v)}
    options={EN_SEMESTERS}
    error={errors.semester}
  />
  <SelectInput
    label="Shift"
    required
    value={values.shift}
    onChange={(v) => set("shift", v)}
    options={EN_SHIFTS}
    error={errors.shift}
  />
  <SelectInput
    label="Blood Group"
    required
    value={values.bloodGroup}
    onChange={(v) => set("bloodGroup", v)}
    options={EN_BLOOD_GROUPS}
    error={errors.bloodGroup}
    placeholder="Select blood group"
  />
  <div className="md:col-span-2">
    <SelectInput
      label="Technology"
      required
      value={values.department}
      onChange={(v) => set("department", v)}
      options={EN_TECHNOLOGIES}
      error={errors.department}
    />
  </div>
  <SelectInput
    label="Roll Type"
    required
    value={values.rollType}
    onChange={(v) => set("rollType", v)}
    options={EN_ROLL_TYPES}
    error={errors.rollType}
  />
  <TextInput
    label={values.rollType === "board" ? "Board Roll" : "Class Roll"}
    required
    value={values.rollNumber}
    onChange={(v) => set("rollNumber", v)}
    error={errors.rollNumber}
    placeholder={values.rollType === "board" ? "e.g. 241173" : "e.g. 25"}
  />
  <div className="md:col-span-2">
    <TextInput
      label="Birth Registration / NID Number"
      value={values.birthOrNid}
      onChange={(v) => set("birthOrNid", v)}
      error={errors.birthOrNid}
      placeholder="Optional (10–17 digits)"
    />
  </div>
</FormSection>

            <FormSection step="2" title="Photo" hint="Optional. Choose a file or capture directly with your camera (up to 2MB)">
              <PhotoCaptureField
                photo={photo}
                photoPreview={photoPreview}
                error={errors.photo}
                onChange={(file) => {
                  setPhoto(file);
                  setErrors((p) => ({ ...p, photo: undefined }));
                }}
              />
            </FormSection>

            <FormSection
              step="3"
              title="Room allocation"
              hint="Select the floor first, then choose an available block and type the room number"
            >
              <SelectInput
                label="Floor"
                required
                value={values.floor}
                onChange={(v) => set("floor", v)}
                options={EN_FLOORS}
                error={errors.floor}
                placeholder="Select floor"
              />
              <SelectInput
                label="Block"
                required
                value={values.locationType}
                onChange={(v) => set("locationType", v)}
                options={blockOptions}
                error={errors.locationType}
                disabled={!values.floor}
                placeholder={values.floor ? "Select block" : "Select a floor first"}
              />
              <div className="md:col-span-2">
                <TextInput
                  label="Room Number"
                  required
                  value={values.room}
                  onChange={(v) => set("room", v)}
                  error={errors.room}
                  placeholder="e.g. 124"
                />
              </div>
            </FormSection>

            <FormSection
              step="4"
              title="Family & guardian (Admin private)"
              hint="All parent and guardian fields are optional"
            >
              <TextInput
                label="Father's Name"
                value={values.fatherName}
                onChange={(v) => set("fatherName", v)}
                error={errors.fatherName}
                placeholder="Optional"
              />
              <TextInput
                label="Father's Mobile"
                value={values.fatherMobile}
                onChange={(v) => set("fatherMobile", v)}
                error={errors.fatherMobile}
                placeholder="Optional (01712345678)"
                type="tel"
              />
              <TextInput
                label="Mother's Name"
                value={values.motherName}
                onChange={(v) => set("motherName", v)}
                error={errors.motherName}
                placeholder="Optional"
              />
              <TextInput
                label="Mother's Mobile"
                value={values.motherMobile}
                onChange={(v) => set("motherMobile", v)}
                error={errors.motherMobile}
                placeholder="Optional (01712345678)"
                type="tel"
              />
              <TextInput
                label="Guardian's Name"
                value={values.guardianName}
                onChange={(v) => set("guardianName", v)}
                error={errors.guardianName}
                placeholder="Optional"
              />
              <TextInput
                label="Guardian's Mobile"
                value={values.guardianMobile}
                onChange={(v) => set("guardianMobile", v)}
                error={errors.guardianMobile}
                placeholder="Optional (01712345678)"
                type="tel"
              />
            </FormSection>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button type="button" variant="secondary" onPress={handleReset} isDisabled={submitting}>
                Reset form
              </Button>
              <Button type="submit" variant="primary" isDisabled={submitting}>
                {submitLabel}
              </Button>
            </div>
          </form>

          {/* Live preview */}
          <aside className="lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-3xl border border-black/10 bg-white shadow-sm">
              <div className="bg-gradient-to-br from-[#111342] via-[#1b1e63] to-[#23257A] p-5 text-white">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-sky-200">
                  Live preview
                </p>
                <div className="mt-3 flex items-center gap-3">
                  {photoPreview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={photoPreview}
                      alt=""
                      className="h-16 w-16 rounded-2xl object-cover ring-2 ring-white/60"
                    />
                  ) : (
                    <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 text-xl font-bold">
                      {initials || "?"}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-lg font-semibold">
                      {values.name.trim() || "Student name"}
                    </p>
                    <p className="truncate text-sm text-sky-200">
                      {techLabel || "Technology"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-5">
                <PreviewRow label="Session" value={values.session} />
                <PreviewRow
                  label="Semester"
                  value={values.semester ? getSemesterLabel(values.semester, "en") : ""}
                />
                <PreviewRow
                  label="Shift"
                  value={values.shift ? getShiftLabel(values.shift, "en") : ""}
                />
                <PreviewRow label="Blood Group" value={values.bloodGroup} />
                <PreviewRow
                  label={values.rollType === "board" ? "Board Roll" : "Class Roll"}
                  value={values.rollNumber.trim()}
                />
                <PreviewRow
                  label="Floor"
                  value={values.floor ? formatFloorLabel(values.floor, "en") : ""}
                />
                <PreviewRow
                  label="Block"
                  value={values.locationType ? getLocationLabel(values.locationType, "en") : ""}
                />
                <PreviewRow label="Room" value={values.room.trim()} />

                <div className="mt-5">
                  <div className="mb-1 flex justify-between text-xs text-slate-500">
                    <span>Form completion</span>
                    <span className="num font-semibold text-slate-700">{progress}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#23257A] transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

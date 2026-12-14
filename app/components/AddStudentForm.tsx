"use client";

import { useEffect, useMemo, useState } from "react";
import { Button, Input, Label, ListBox, Select, TextField } from "@heroui/react";
import {
  BD_MOBILE_REGEX,
  DEPARTMENT_OPTIONS,
  LOCATION_OPTIONS,
  MAX_PHOTO_BYTES,
  ROLL_TYPE_OPTIONS,
  SEMESTER_OPTIONS,
  SESSION_OPTIONS,
  formatFloorLabel,
  getDepartmentLabel,
  getFloorOptions,
  getInitials,
  getLocationLabel,
  getSemesterLabel,
  localizeOptions,
} from "@/app/lib/hostelConfig";
import {
  createStudent,
  uploadStudentPhoto,
  type CreateStudentPayload,
  type Student,
} from "@/app/services/studentsApi";

type Option = { id: string; label: string };

type FormValues = {
  name: string;
  session: string;
  department: string;
  semester: string;
  rollType: string;
  rollNumber: string;
  locationType: string;
  floor: string;
  room: string;
  mobile: string;
  fatherName: string;
  motherName: string;
  guardianName: string;
  guardianMobile: string;
};

type FormErrors = Partial<Record<keyof FormValues | "photo", string>>;

const INITIAL: FormValues = {
  name: "",
  session: "",
  department: "",
  semester: "",
  rollType: "class",
  rollNumber: "",
  locationType: "",
  floor: "",
  room: "",
  mobile: "",
  fatherName: "",
  motherName: "",
  guardianName: "",
  guardianMobile: "",
};

const REQUIRED_KEYS: (keyof FormValues)[] = [
  "name",
  "mobile",
  "session",
  "department",
  "semester",
  "rollNumber",
  "locationType",
  "floor",
  "room",
  "fatherName",
  "motherName",
  "guardianName",
  "guardianMobile",
];

function validate(v: FormValues, photo: File | null): FormErrors {
  const e: FormErrors = {};

  if (v.name.trim().length < 2) e.name = "Please enter the student's full name.";
  if (!v.session) e.session = "Please select a session.";
  if (!v.department) e.department = "Please select a department.";
  if (!v.semester) e.semester = "Please select a semester.";

  const rollLabel = v.rollType === "board" ? "Board roll" : "Class roll";
  if (!v.rollType) e.rollType = "Please choose a roll type.";
  if (!v.rollNumber.trim()) e.rollNumber = `${rollLabel} is required.`;
  else if (!/^\d+$/.test(v.rollNumber.trim())) e.rollNumber = `${rollLabel} must contain numbers only.`;
  else if (v.rollType === "board" && !/^\d{4,10}$/.test(v.rollNumber.trim())) {
    e.rollNumber = "Board roll must be 4 to 10 digits.";
  }

  if (!v.locationType) e.locationType = "Please select Block A, Block B or Corridor.";
  if (v.locationType && !v.floor) e.floor = "Please select a floor.";
  if (!v.room.trim()) e.room = "Please enter the room number.";

  if (!v.mobile.trim()) e.mobile = "Mobile number is required.";
  else if (!BD_MOBILE_REGEX.test(v.mobile.trim())) {
    e.mobile = "Enter a valid 11-digit number, e.g. 01712345678.";
  }

  if (v.fatherName.trim().length < 2) e.fatherName = "Please enter the father's name.";
  if (v.motherName.trim().length < 2) e.motherName = "Please enter the mother's name.";
  if (v.guardianName.trim().length < 2) e.guardianName = "Please enter the guardian's name.";

  if (!v.guardianMobile.trim()) e.guardianMobile = "Guardian mobile number is required.";
  else if (!BD_MOBILE_REGEX.test(v.guardianMobile.trim())) {
    e.guardianMobile = "Enter a valid 11-digit number, e.g. 01712345678.";
  }

  if (photo) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(photo.type)) {
      e.photo = "Only JPG, PNG or WEBP images are allowed.";
    } else if (photo.size > MAX_PHOTO_BYTES) {
      e.photo = "Photo must be smaller than 2MB.";
    }
  }

  return e;
}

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
        <span className="num flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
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
const EN_DEPARTMENTS = localizeOptions(DEPARTMENT_OPTIONS, "en");
const EN_ROLL_TYPES = localizeOptions(ROLL_TYPE_OPTIONS, "en");
const EN_LOCATIONS = localizeOptions(LOCATION_OPTIONS, "en");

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
  const deptLabel = values.department ? getDepartmentLabel(values.department, "en", true) : "";

  const floorOptions = useMemo(
    () => (values.locationType ? localizeOptions(getFloorOptions(values.locationType), "en") : []),
    [values.locationType],
  );

  function set<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setSuccess(false);
    setValues((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "locationType") next.floor = "";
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

    const found = validate(values, photo);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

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
          return;
        }
      }

      const payload: CreateStudentPayload = {
        name: values.name.trim(),
        session: values.session,
        department: values.department,
        semester: values.semester,
        rollType: values.rollType,
        rollNumber: values.rollNumber.trim(),
        locationType: values.locationType,
        floor: values.floor,
        room: values.room.trim(),
        mobile: values.mobile.trim(),
        fatherName: values.fatherName.trim(),
        motherName: values.motherName.trim(),
        guardianName: values.guardianName.trim(),
        guardianMobile: values.guardianMobile.trim(),
        photoUrl,
      };

      setSubmitLabel("Saving student...");
      const res = await createStudent(payload);

      setValues(INITIAL);
      setPhoto(null);
      setErrors({});
      setSuccess(true);
      onStudentCreated?.(res.data);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not save the student.";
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
          <span className="text-xs font-semibold tracking-[0.2em] text-emerald-700">
            ADMIN / NEW STUDENT
          </span>
          <h2 className="mt-2 text-3xl font-semibold leading-tight text-slate-900 sm:text-4xl">
            Add a new <span className="text-emerald-600">student</span>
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
                className="flex items-start gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-900"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs text-white">
                  ✓
                </span>
                <div>
                  <p className="font-semibold">Student added successfully</p>
                  <p className="text-emerald-800">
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
              hint="Basic details and academic info"
            >
              <TextInput
                label="Full Name"
                required
                value={values.name}
                onChange={(v) => set("name", v)}
                error={errors.name}
                placeholder="e.g. MD. Ashikur Rahman"
              />
              <TextInput
                label="Mobile Number"
                required
                value={values.mobile}
                onChange={(v) => set("mobile", v)}
                error={errors.mobile}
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
              <div className="md:col-span-2">
                <SelectInput
                  label="Department"
                  required
                  value={values.department}
                  onChange={(v) => set("department", v)}
                  options={EN_DEPARTMENTS}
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
            </FormSection>

            <FormSection step="2" title="Photo" hint="Optional. JPG, PNG or WEBP, up to 2MB">
              <div className="md:col-span-2">
                <label
                  htmlFor="student-photo"
                  className="flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-dashed border-black/15 p-4 transition hover:border-emerald-500 hover:bg-emerald-50/50"
                >
                  {photoPreview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={photoPreview}
                      alt="Selected student photo preview"
                      className="h-20 w-20 rounded-2xl object-cover"
                    />
                  ) : (
                    <span className="flex h-20 w-20 items-center justify-center rounded-2xl bg-slate-100 text-2xl text-slate-400">
                      ＋
                    </span>
                  )}
                  <span className="flex-1 text-sm">
                    <span className="block font-medium text-slate-800">
                      {photo ? photo.name : "Click to choose a photo"}
                    </span>
                    <span className="text-slate-500">
                      {photo ? `${Math.round(photo.size / 1024)} KB` : "A clear, front-facing photo works best"}
                    </span>
                  </span>
                  {photo && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setPhoto(null);
                        setErrors((p) => ({ ...p, photo: undefined }));
                      }}
                      className="rounded-full border border-black/10 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      Remove
                    </button>
                  )}
                </label>
                <input
                  id="student-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={(e) => {
                    setPhoto(e.target.files?.[0] ?? null);
                    setErrors((p) => ({ ...p, photo: undefined }));
                  }}
                />
                <ErrorText message={errors.photo} />
              </div>
            </FormSection>

            <FormSection
              step="3"
              title="Room allocation"
              hint="Pick the section and floor, then type the room number"
            >
              <SelectInput
                label="Section"
                required
                value={values.locationType}
                onChange={(v) => set("locationType", v)}
                options={EN_LOCATIONS}
                error={errors.locationType}
                placeholder="Block A / Block B / Corridor"
              />
              <SelectInput
                label="Floor"
                required
                value={values.floor}
                onChange={(v) => set("floor", v)}
                options={floorOptions}
                error={errors.floor}
                disabled={!values.locationType}
                placeholder={values.locationType ? "Select floor" : "Select a section first"}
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
              title="Family & guardian"
              hint="Used for emergencies and contact"
            >
              <TextInput
                label="Father's Name"
                required
                value={values.fatherName}
                onChange={(v) => set("fatherName", v)}
                error={errors.fatherName}
              />
              <TextInput
                label="Mother's Name"
                required
                value={values.motherName}
                onChange={(v) => set("motherName", v)}
                error={errors.motherName}
              />
              <TextInput
                label="Guardian's Name"
                required
                value={values.guardianName}
                onChange={(v) => set("guardianName", v)}
                error={errors.guardianName}
              />
              <TextInput
                label="Guardian's Mobile"
                required
                value={values.guardianMobile}
                onChange={(v) => set("guardianMobile", v)}
                error={errors.guardianMobile}
                placeholder="01712345678"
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
              <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 p-5 text-white">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-emerald-100">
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
                    <p className="truncate text-sm text-emerald-100">
                      {deptLabel || "Department"}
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
                  label={values.rollType === "board" ? "Board Roll" : "Class Roll"}
                  value={values.rollNumber.trim()}
                />
                <PreviewRow
                  label="Location"
                  value={
                    values.locationType
                      ? `${getLocationLabel(values.locationType, "en")}${
                          values.floor ? `, ${formatFloorLabel(values.floor, "en")}` : ""
                        }`
                      : ""
                  }
                />
                <PreviewRow label="Room" value={values.room.trim()} />

                <div className="mt-5">
                  <div className="mb-1 flex justify-between text-xs text-slate-500">
                    <span>Form completion</span>
                    <span className="num font-semibold text-slate-700">{progress}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-600 transition-all"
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

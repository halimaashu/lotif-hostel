import { BD_MOBILE_REGEX, MAX_PHOTO_BYTES } from "@/app/lib/hostelConfig";

export type StudentFormValues = {
  name: string;
  session: string;
  department: string;
  semester: string;
  shift: string;
  bloodGroup: string;
  birthOrNid: string;
  rollType: string;
  rollNumber: string;
  locationType: string;
  floor: string;
  room: string;
  mobile: string;
  emergencyMobile: string;
  fatherName: string;
  fatherMobile: string;
  motherName: string;
  motherMobile: string;
  guardianName: string;
  guardianMobile: string;
};

export type StudentFormErrors = Partial<Record<keyof StudentFormValues | "photo", string>>;

export function validateStudentForm(
  v: StudentFormValues,
  photo: File | null,
): StudentFormErrors {
  const e: StudentFormErrors = {};

  if (v.name.trim().length < 2) e.name = "Please enter the student's full name.";
  if (!v.session) e.session = "Please select a session.";
  if (!v.department) e.department = "Please select a technology.";
  if (!v.semester) e.semester = "Please select a semester.";
  if (!v.shift) e.shift = "Please select a shift.";
  if (!v.bloodGroup) e.bloodGroup = "Please select a blood group.";

  const rollLabel = v.rollType === "board" ? "Board roll" : "Class roll";
  if (!v.rollType) e.rollType = "Please choose a roll type.";
  if (!v.rollNumber.trim()) e.rollNumber = `${rollLabel} is required.`;
  else if (!/^\d+$/.test(v.rollNumber.trim())) e.rollNumber = `${rollLabel} must contain numbers only.`;
  else if (v.rollType === "board" && !/^\d{4,10}$/.test(v.rollNumber.trim())) {
    e.rollNumber = "Board roll must be 4 to 10 digits.";
  }

  const cleanedNid = v.birthOrNid.replace(/[\s-]/g, "");
  if (cleanedNid && !/^\d{10,17}$/.test(cleanedNid)) {
    e.birthOrNid = "Birth Reg or NID must be 10 to 17 digits.";
  }

  if (!v.floor) e.floor = "Please select a floor.";
  if (v.floor && !v.locationType) e.locationType = "Please select an available block.";
  if (v.floor === "0" && v.locationType === "corridor") {
    e.locationType = "Corridor is not available on Ground Floor.";
  }
  if (!v.room.trim()) e.room = "Please enter the room number.";

  if (!v.mobile.trim()) e.mobile = "Mobile number is required.";
  else if (!BD_MOBILE_REGEX.test(v.mobile.trim())) {
    e.mobile = "Enter a valid 11-digit number, e.g. 01712345678.";
  }

  // Emergency mobile ekhon required
  if (!v.emergencyMobile.trim()) {
    e.emergencyMobile = "Emergency mobile number is required.";
  } else if (!BD_MOBILE_REGEX.test(v.emergencyMobile.trim())) {
    e.emergencyMobile = "Enter a valid 11-digit number, e.g. 01712345678.";
  }

  if (v.fatherName.trim() && v.fatherName.trim().length < 2) {
    e.fatherName = "Father's name must be at least 2 characters.";
  }
  if (v.fatherMobile.trim() && !BD_MOBILE_REGEX.test(v.fatherMobile.trim())) {
    e.fatherMobile = "Enter a valid 11-digit number, e.g. 01712345678.";
  }

  if (v.motherName.trim() && v.motherName.trim().length < 2) {
    e.motherName = "Mother's name must be at least 2 characters.";
  }
  if (v.motherMobile.trim() && !BD_MOBILE_REGEX.test(v.motherMobile.trim())) {
    e.motherMobile = "Enter a valid 11-digit number, e.g. 01712345678.";
  }

  if (v.guardianName.trim() && v.guardianName.trim().length < 2) {
    e.guardianName = "Guardian's name must be at least 2 characters.";
  }

  if (v.guardianMobile.trim() && !BD_MOBILE_REGEX.test(v.guardianMobile.trim())) {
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

export function isDuplicateRollError(err: unknown, message: string): boolean {
  const status =
    err && typeof err === "object" && "status" in err
      ? (err as { status?: number }).status
      : undefined;
  return (
    status === 409 ||
    /duplicate|e11000|already exists|roll\s*number/i.test(message)
  );
}
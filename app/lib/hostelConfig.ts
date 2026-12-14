export type Language = "bn" | "en";

export type SelectOption = {
  id: string;
  label: {
    bn: string;
    en: string;
  };
};

export const LOCATIONS = {
  A: {
    floors: 3,
    label: { bn: "ব্লক A", en: "Block A" },
  },
  B: {
    floors: 4,
    label: { bn: "ব্লক B", en: "Block B" },
  },
  corridor: {
    floors: 4,
    label: { bn: "করিডোর", en: "Corridor" },
  },
} as const;

export type LocationKey = keyof typeof LOCATIONS;

export const LOCATION_OPTIONS: SelectOption[] = (Object.keys(LOCATIONS) as LocationKey[]).map((key) => ({
  id: key,
  label: LOCATIONS[key].label,
}));

export const SESSION_VALUES = ["2022-23", "2023-24", "2024-25", "2025-26", "2026-27"] as const;

export const SESSION_OPTIONS: SelectOption[] = SESSION_VALUES.map((s) => ({
  id: s,
  label: { bn: s, en: s },
}));

export const DEPARTMENT_OPTIONS: SelectOption[] = [
  { id: "Computer Science & Technology", bn: "কম্পিউটার সায়েন্স অ্যান্ড টেকনোলজি" },
  { id: "Civil Technology", bn: "সিভিল টেকনোলজি" },
  { id: "Electrical Technology", bn: "ইলেকট্রিক্যাল টেকনোলজি" },
  { id: "Electronics Technology", bn: "ইলেকট্রনিক্স টেকনোলজি" },
  { id: "Mechanical Technology", bn: "মেকানিক্যাল টেকনোলজি" },
  { id: "Architecture Technology", bn: "আর্কিটেকচার টেকনোলজি" },
  { id: "Food Technology", bn: "ফুড টেকনোলজি" },
  { id: "Chemical Technology", bn: "কেমিক্যাল টেকনোলজি" },
  { id: "Environmental Technology", bn: "এনভায়রনমেন্টাল টেকনোলজি" },
  { id: "Power Technology", bn: "পাওয়ার টেকনোলজি" },
  { id: "Automobile Technology", bn: "অটোমোবাইল টেকনোলজি" },
  { id: "Refrigeration & Air Conditioning (RAC) Technology", bn: "রেফ্রিজারেশন অ্যান্ড এয়ার কন্ডিশনিং (RAC)" },
].map((d) => ({
  id: d.id,
  label: { bn: d.bn, en: d.id },
}));

export const SEMESTER_VALUES = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"] as const;

export const SEMESTER_OPTIONS: SelectOption[] = SEMESTER_VALUES.map((val) => ({
  id: val,
  label: {
    bn: `${val} সেমিস্টার`,
    en: `${val} Semester`,
  },
}));

export const ROLL_TYPE_OPTIONS: SelectOption[] = [
  { id: "class", label: { bn: "Class Roll", en: "Class Roll" } },
  { id: "board", label: { bn: "Board Roll", en: "Board Roll" } },
];

export const BD_MOBILE_REGEX = /^01[3-9]\d{8}$/;
export const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

const EN_ORDINALS = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"];

export function formatFloorLabel(floor: string | number, lang: Language): string {
  const num = Number(floor);
  if (!Number.isFinite(num) || num < 1) return String(floor);
  const ord = EN_ORDINALS[num - 1] ?? `${num}th`;
  return lang === "bn" ? `${num} তলা` : `${ord} Floor`;
}

export function getFloorOptions(locationType: string): SelectOption[] {
  const maxFloors =
    locationType && locationType in LOCATIONS
      ? LOCATIONS[locationType as LocationKey].floors
      : 4;

  return Array.from({ length: maxFloors }, (_, i) => {
    const floorNum = i + 1;
    return {
      id: String(floorNum),
      label: {
        bn: formatFloorLabel(floorNum, "bn"),
        en: formatFloorLabel(floorNum, "en"),
      },
    };
  });
}

export function getLocationLabel(locationType: string, lang: Language): string {
  if (locationType in LOCATIONS) {
    return LOCATIONS[locationType as LocationKey].label[lang];
  }
  return locationType;
}

export function getDepartmentLabel(department: string, lang: Language, short = false): string {
  const match = DEPARTMENT_OPTIONS.find((d) => d.id === department);
  const full = match ? match.label[lang] : department;
  if (!short) return full;
  if (lang === "en") {
    return full.replace(/ Technology$/, "").replace(/ \(RAC\)/, "");
  }
  return full.replace(/ টেকনোলজি$/, "");
}

export function getSemesterLabel(semester: string, lang: Language): string {
  const match = SEMESTER_OPTIONS.find((s) => s.id === semester);
  return match ? match.label[lang] : semester;
}

export function getRollTypeLabel(rollType: string, lang: Language): string {
  const match = ROLL_TYPE_OPTIONS.find((r) => r.id === rollType);
  return match ? match.label[lang] : rollType;
}

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function localizeOptions(
  options: SelectOption[],
  lang: Language,
): { id: string; label: string }[] {
  return options.map((opt) => ({ id: opt.id, label: opt.label[lang] }));
}

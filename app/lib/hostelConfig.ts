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
    floors: 4,
    label: { bn: "ব্লক A", en: "A-Block" },
  },
  B: {
    floors: 4,
    label: { bn: "ব্লক B", en: "B-Block" },
  },
  corridor: {
    floors: 3,
    label: { bn: "করিডোর", en: "Corridor" },
  },
} as const;

export type LocationKey = keyof typeof LOCATIONS;

export const LOCATION_OPTIONS: SelectOption[] = (Object.keys(LOCATIONS) as LocationKey[]).map((key) => ({
  id: key,
  label: LOCATIONS[key].label,
}));

export const SESSION_VALUES = [
  "2019-20",
  "2020-21",
  "2021-22",
  "2022-23",
  "2023-24",
  "2024-25",
  "2025-26",
  "2026-27",
  "2027-28",
  "2028-29",
  "2029-30",
] as const;

export const SESSION_OPTIONS: SelectOption[] = SESSION_VALUES.map((s) => ({
  id: s,
  label: { bn: s, en: s },
}));

export const TECHNOLOGY_OPTIONS: SelectOption[] = [
  { id: "Architecture", bn: "আর্কিটেকচার" },
  { id: "Automobile", bn: "অটোমোবাইল" },
  { id: "Chemical", bn: "কেমিক্যাল" },
  { id: "Civil", bn: "সিভিল" },
  { id: "Electrical", bn: "ইলেকট্রিক্যাল" },
  { id: "Electronics", bn: "ইলেকট্রনিক্স" },
  { id: "Food", bn: "ফুড" },
  { id: "Mechanical", bn: "মেকানিক্যাল" },
  { id: "Power", bn: "পাওয়ার" },
  {
    id: "Refrigeration & Air Conditioning",
    bn: "RAC",
  },
  { id: "Computer Science", bn: "কম্পিউটার সায়েন্স" },
  { id: "Environmental", bn: "এনভায়রনমেন্টাল" },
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

export const SHIFT_OPTIONS: SelectOption[] = [
  { id: "Morning", label: { bn: "প্রথম শিফট", en: "1st Shift" } },
  { id: "Day", label: { bn: "দ্বিতীয় শিফট", en: "2nd Shift" } },
];

export const BLOOD_GROUP_VALUES = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"] as const;

export const BLOOD_GROUP_OPTIONS: SelectOption[] = BLOOD_GROUP_VALUES.map((bg) => ({
  id: bg,
  label: { bn: bg, en: bg },
}));

export const ROLL_TYPE_OPTIONS: SelectOption[] = [
  { id: "class", label: { bn: "Class Roll", en: "Class Roll" } },
  { id: "board", label: { bn: "Board Roll", en: "Board Roll" } },
];

export const BD_MOBILE_REGEX = /^01[3-9]\d{8}$/;
export const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

const FLOOR_NAMES_EN = ["Ground Floor", "1st Floor", "2nd Floor", "3rd Floor"];
const FLOOR_NAMES_BN = ["1 তলা", "2 তলা", "3 তলা", "4 তলা"];

export const FLOOR_VALUES = ["0", "1", "2", "3"] as const;

export function formatFloorLabel(floor: string | number, lang: Language): string {
  const num = Number(floor);
  if (!Number.isFinite(num) || num < 0) return String(floor);
  if (lang === "bn") {
    return FLOOR_NAMES_BN[num] ?? `${num} ফ্লোর`;
  }
  return FLOOR_NAMES_EN[num] ?? `${num}th Floor`;
}

export const FLOOR_OPTIONS: SelectOption[] = FLOOR_VALUES.map((val) => ({
  id: val,
  label: {
    bn: formatFloorLabel(val, "bn"),
    en: formatFloorLabel(val, "en"),
  },
}));

export function getBlockOptionsForFloor(floor: string): SelectOption[] {
  if (!floor) return [];
  if (floor === "0") {
    return LOCATION_OPTIONS.filter((opt) => opt.id !== "corridor");
  }
  return LOCATION_OPTIONS;
}

export function getFloorOptions(): SelectOption[] {
  return FLOOR_OPTIONS;
}

export function getLocationLabel(locationType: string, lang: Language): string {
  if (locationType in LOCATIONS) {
    return LOCATIONS[locationType as LocationKey].label[lang];
  }
  return locationType;
}

const LEGACY_TECH_MAP: Record<string, string> = {
  Architecture: "Architecture Technology",
  Automobile: "Automobile Technology",
  Chemical: "Chemical Technology",
  Civil: "Civil Technology",
  Electrical: "Electrical Technology",
  Electronics: "Electronics Technology",
  Food: "Food Technology",
  Mechanical: "Mechanical Technology",
  Power: "Power Technology",
  "Refrigeration & Air Conditioning": "Refrigeration & Air Conditioning (RAC) Technology",
  "Computer Science": "Computer Science & Technology",
  Environmental: "Environmental Technology",
};

export function normalizeTechnologyId(technology: string): string {
  const trimmed = technology.trim();
  const direct = TECHNOLOGY_OPTIONS.find((d) => d.id === trimmed);
  if (direct) return direct.id;
  for (const [shortId, legacyId] of Object.entries(LEGACY_TECH_MAP)) {
    if (legacyId.toLowerCase() === trimmed.toLowerCase()) {
      return shortId;
    }
  }
  return trimmed;
}

export function getLegacyTechnologyId(shortId: string): string | null {
  return LEGACY_TECH_MAP[shortId] ?? null;
}

export function getTechnologyLabel(technology: string, lang: Language, short = false): string {
  const normalized = normalizeTechnologyId(technology);
  const match = TECHNOLOGY_OPTIONS.find((d) => d.id === normalized);
  const full = match ? match.label[lang] : technology;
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

export function getShiftLabel(shift: string, lang: Language): string {
  const match = SHIFT_OPTIONS.find((s) => s.id === shift);
  return match ? match.label[lang] : shift;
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

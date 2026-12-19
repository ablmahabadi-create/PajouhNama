import {
  formatDate as legacyFormatDate,
  formatShortDate as legacyFormatShortDate,
  gregorianToJalali as legacyGregorianToJalali,
  isoToJalali as legacyIsoToJalali,
  jalaliToGregorian as legacyJalaliToGregorian,
  jalaliToISO as legacyJalaliToISO,
  toEnDigits as legacyToEnDigits,
  toFaDigits as legacyToFaDigits,
} from "@/core/date.js";
import type { Locale } from "./types";

export type CalendarKind = "jalali" | "gregorian";

export interface JalaliDate {
  jy: number;
  jm: number;
  jd: number;
}

export interface CalendarCell {
  iso: string;
  day: number;
  inMonth: boolean;
}

export interface ICSEvent {
  uid: string;
  title: string;
  date: string;
  time?: string | null;
  timezone?: string | null;
  endDate?: string | null;
  endTime?: string | null;
  description?: string;
  url?: string;
  reminderDays?: number | null;
}

const FA_MONTHS = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];
const EN_JALALI_MONTHS = [
  "Farvardin",
  "Ordibehesht",
  "Khordad",
  "Tir",
  "Mordad",
  "Shahrivar",
  "Mehr",
  "Aban",
  "Azar",
  "Dey",
  "Bahman",
  "Esfand",
];
const EN_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const FA_WEEKDAYS = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];
const EN_WEEKDAYS = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];

export function toEnglishDigits(value: string): string {
  return legacyToEnDigits(value);
}

export function toPersianDigits(value: string | number): string {
  return legacyToFaDigits(String(value));
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function isDateOnly(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function parseGregorianParts(iso: string): { gy: number; gm: number; gd: number } | null {
  if (!isDateOnly(iso)) return null;
  const [gy, gm, gd] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(gy, gm - 1, gd));
  if (
    date.getUTCFullYear() !== gy ||
    date.getUTCMonth() !== gm - 1 ||
    date.getUTCDate() !== gd
  ) {
    return null;
  }
  return { gy, gm, gd };
}

export function gregorianToJalali(gy: number, gm: number, gd: number): JalaliDate {
  return legacyGregorianToJalali(gy, gm, gd);
}

export function isoToJalali(iso: string): JalaliDate | null {
  const parts = parseGregorianParts(iso);
  if (!parts) return null;
  return legacyIsoToJalali(iso);
}

export function jalaliToGregorian(jy: number, jm: number, jd: number): {
  gy: number;
  gm: number;
  gd: number;
} {
  return legacyJalaliToGregorian(jy, jm, jd);
}

export function jalaliToISODate(jy: number, jm: number, jd: number): string | null {
  if (![jy, jm, jd].every(Number.isInteger) || jm < 1 || jm > 12 || jd < 1 || jd > 31) {
    return null;
  }
  const iso = legacyJalaliToISO(jy, jm, jd);
  const roundTrip = isoToJalali(iso);
  if (!roundTrip || roundTrip.jy !== jy || roundTrip.jm !== jm || roundTrip.jd !== jd) {
    return null;
  }
  return parseGregorianParts(iso) ? iso : null;
}

export function isValidISODate(iso: string): boolean {
  return parseGregorianParts(iso) !== null;
}

export function addDays(iso: string, days: number): string {
  const parts = parseGregorianParts(iso);
  if (!parts) return "";
  const date = new Date(Date.UTC(parts.gy, parts.gm - 1, parts.gd));
  date.setUTCDate(date.getUTCDate() + days);
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

export function todayISO(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function formatShortDate(
  iso: string | null | undefined,
  locale: Locale = "fa",
  calendar: CalendarKind = "jalali",
): string {
  if (!iso || !isValidISODate(iso)) return locale === "fa" ? "نامشخص" : "Unknown";
  if (calendar === "jalali") {
    const jalali = isoToJalali(iso);
    if (!jalali) return locale === "fa" ? "نامشخص" : "Unknown";
    const value = `${jalali.jy}/${pad(jalali.jm)}/${pad(jalali.jd)}`;
    return locale === "fa" ? toPersianDigits(value) : value;
  }
  const [gy, gm, gd] = iso.split("-");
  const value = `${gy}/${gm}/${gd}`;
  return locale === "fa" ? toPersianDigits(value) : value;
}

export function formatLongDate(
  iso: string | null | undefined,
  locale: Locale = "fa",
  calendar: CalendarKind = "jalali",
): string {
  if (!iso || !isValidISODate(iso)) return locale === "fa" ? "نامشخص" : "Unknown";
  if (calendar === "jalali") {
    const jalali = isoToJalali(iso);
    if (!jalali) return locale === "fa" ? "نامشخص" : "Unknown";
    if (locale === "fa") {
      return `${toPersianDigits(jalali.jd)} ${FA_MONTHS[jalali.jm - 1]} ${toPersianDigits(jalali.jy)}`;
    }
    return `${EN_JALALI_MONTHS[jalali.jm - 1]} ${jalali.jd}, ${jalali.jy} AP`;
  }
  const parts = parseGregorianParts(iso)!;
  if (locale === "fa") {
    return `${toPersianDigits(parts.gd)} ${EN_MONTHS[parts.gm - 1]} ${toPersianDigits(parts.gy)}`;
  }
  return `${EN_MONTHS[parts.gm - 1]} ${parts.gd}, ${parts.gy}`;
}

export function formatDateTime(
  iso: string,
  time?: string | null,
  timezone?: string | null,
  locale: Locale = "fa",
  calendar: CalendarKind = "jalali",
): string {
  const base = formatLongDate(iso, locale, calendar);
  if (!time) return base;
  const clock = locale === "fa" ? toPersianDigits(time) : time;
  return `${base} · ${clock}${timezone ? ` (${timezone})` : ""}`;
}

export function parseDateInput(value: string, calendar: CalendarKind): string | null {
  const normalized = toEnglishDigits(value).trim().replace(/[.\\/]/g, "-");
  const match = normalized.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (calendar === "jalali") return jalaliToISODate(year, month, day);
  const iso = `${year}-${pad(month)}-${pad(day)}`;
  return isValidISODate(iso) ? iso : null;
}

export function monthGrid(
  year: number,
  month: number,
  calendar: CalendarKind = "jalali",
): { cells: Array<CalendarCell | null>; label: string } {
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    return { cells: [], label: "" };
  }
  let firstISO: string;
  let daysInMonth: number;
  if (calendar === "jalali") {
    const first = jalaliToISODate(year, month, 1);
    if (!first) return { cells: [], label: "" };
    firstISO = first;
    const nextYear = month === 12 ? year + 1 : year;
    const nextMonth = month === 12 ? 1 : month + 1;
    const next = jalaliToISODate(nextYear, nextMonth, 1);
    if (!next) return { cells: [], label: "" };
    daysInMonth = Math.round(
      (Date.parse(`${next}T00:00:00Z`) - Date.parse(`${firstISO}T00:00:00Z`)) / 86400000,
    );
  } else {
    const first = parseGregorianParts(`${year}-${pad(month)}-01`);
    if (!first) return { cells: [], label: "" };
    firstISO = `${year}-${pad(month)}-01`;
    daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  }
  const firstDate = new Date(`${firstISO}T00:00:00Z`);
  const startDow = calendar === "jalali" ? (firstDate.getUTCDay() + 1) % 7 : firstDate.getUTCDay();
  const cells: Array<CalendarCell | null> = Array.from({ length: startDow }, () => null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({ iso: addDays(firstISO, day - 1), day, inMonth: true });
  }
  while (cells.length % 7 !== 0) cells.push(null);
  const label =
    calendar === "jalali"
      ? `${year === 0 ? "" : ""}${(EN_JALALI_MONTHS[month - 1] || "")} ${year}`
      : `${EN_MONTHS[month - 1]} ${year}`;
  return { cells, label };
}

export function monthLabel(
  year: number,
  month: number,
  locale: Locale = "fa",
  calendar: CalendarKind = "jalali",
): string {
  if (calendar === "jalali") {
    if (locale === "fa") return `${FA_MONTHS[month - 1]} ${toPersianDigits(year)}`;
    return `${EN_JALALI_MONTHS[month - 1]} ${year} AP`;
  }
  if (locale === "fa") return `${EN_MONTHS[month - 1]} ${toPersianDigits(year)}`;
  return `${EN_MONTHS[month - 1]} ${year}`;
}

export function weekdayLabels(locale: Locale = "fa", calendar: CalendarKind = "jalali"): string[] {
  if (calendar === "gregorian") {
    const sundayFirst = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    return locale === "fa"
      ? ["یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"]
      : sundayFirst;
  }
  return locale === "fa" ? FA_WEEKDAYS : EN_WEEKDAYS;
}

function icsEscape(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function foldLine(line: string): string[] {
  if (new TextEncoder().encode(line).length <= 75) return [line];
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const bytes = encoder.encode(line);
  const chunks: string[] = [];
  let start = 0;
  let limit = 75;
  while (start < bytes.length) {
    let end = Math.min(start + limit, bytes.length);
    while (end > start && (bytes[end] & 0xc0) === 0x80) end -= 1;
    chunks.push(decoder.decode(bytes.slice(start, end)));
    start = end;
    limit = 74; // a leading space is required on continuation lines
  }
  return chunks.map((chunk, index) => (index === 0 ? chunk : ` ${chunk}`));
}

function icsDate(iso: string): string {
  return iso.replaceAll("-", "");
}

export function buildICS(events: ICSEvent[], now: Date = new Date()): string {
  const stamp = `${now.toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`;
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//PajouhNama//Research Calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];
  const seen = new Set<string>();
  for (const event of events) {
    if (!event.uid || seen.has(event.uid) || !isValidISODate(event.date)) continue;
    seen.add(event.uid);
    lines.push("BEGIN:VEVENT");
    lines.push(`UID:${icsEscape(event.uid)}@pajouhnama.local`);
    lines.push(`DTSTAMP:${stamp}`);
    if (event.time && /^\d{2}:\d{2}$/.test(event.time)) {
      const time = event.time.replace(":", "") + "00";
      const zone = event.timezone ? `;TZID=${event.timezone}` : "";
      lines.push(`DTSTART${zone}:${icsDate(event.date)}T${time}`);
      if (event.endTime && /^\d{2}:\d{2}$/.test(event.endTime)) {
        lines.push(`DTEND${zone}:${icsDate(event.endDate || event.date)}T${event.endTime.replace(":", "")}00`);
      }
    } else {
      lines.push(`DTSTART;VALUE=DATE:${icsDate(event.date)}`);
      const end = event.endDate && isValidISODate(event.endDate) ? event.endDate : addDays(event.date, 1);
      lines.push(`DTEND;VALUE=DATE:${icsDate(end)}`);
    }
    lines.push(`SUMMARY:${icsEscape(event.title)}`);
    if (event.description) lines.push(`DESCRIPTION:${icsEscape(event.description)}`);
    if (event.url && /^https?:\/\//.test(event.url)) lines.push(`URL:${event.url}`);
    if (event.reminderDays !== null && event.reminderDays !== undefined) {
      lines.push(
        "BEGIN:VALARM",
        "ACTION:DISPLAY",
        `DESCRIPTION:${icsEscape(event.title)}`,
        `TRIGGER:-P${Math.max(0, Math.trunc(event.reminderDays))}D`,
        "END:VALARM",
      );
    }
    lines.push("END:VEVENT");
  }
  lines.push("END:VCALENDAR", "");
  return lines.flatMap(foldLine).join("\r\n");
}

// Kept as a small compatibility re-export for server components that used the
// original formatter while the typed module is being adopted.
export { legacyFormatDate, legacyFormatShortDate };

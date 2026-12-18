// Central date module: test clock, Jalali/Gregorian conversion, formatting,
// deadline derivation, and ICS serialisation. Every page uses this module.
import { STORAGE } from "../config.js";

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

export function toFaDigits(value) {
  return String(value).replace(/[0-9]/g, (d) => FA_DIGITS[+d]);
}
export function toEnDigits(value) {
  return String(value)
    .replace(/[۰-۹]/g, (d) => FA_DIGITS.indexOf(d))
    .replace(/[٠-٩]/g, (d) => AR_DIGITS.indexOf(d));
}

// ---- Test clock -----------------------------------------------------------
// Dates in fixtures are day offsets from this clock. Override with
// localStorage "pn2:clock" or globalThis.__PN_TEST_CLOCK__ (tests).
export function clockDate() {
  let override = null;
  try {
    override =
      globalThis.__PN_TEST_CLOCK__ ??
      (typeof localStorage !== "undefined" ? localStorage.getItem(STORAGE.clockKey) : null);
  } catch {
    override = null;
  }
  if (override) {
    const d = new Date(String(override).length <= 10 ? override + "T12:00:00" : override);
    if (!Number.isNaN(d.getTime())) return d;
  }
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0);
}

export function localDate(date = clockDate()) {
  return new Date(+date - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function todayISO() {
  return localDate(clockDate());
}

export function shift(days, from = clockDate()) {
  const d = new Date(from);
  d.setDate(d.getDate() + Number(days || 0));
  return localDate(d);
}

export function parseISO(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return null;
  const d = new Date(iso.slice(0, 10) + "T12:00:00");
  return Number.isNaN(d.getTime()) ? null : d;
}

export function daysBetween(fromISO, toISO) {
  const a = parseISO(fromISO);
  const b = parseISO(toISO);
  if (!a || !b) return null;
  return Math.round((+b - +a) / 86400000);
}

export function daysUntil(iso) {
  if (!iso) return null;
  return daysBetween(todayISO(), iso);
}

// ---- Jalali (Solar Hijri) conversion (jalaali-js algorithm) ---------------
const BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394,
  2456, 3178,
];
const div = (a, b) => ~~(a / b);
const mod = (a, b) => a - ~~(a / b) * b;

function jalCal(jy) {
  const bl = BREAKS.length;
  const gy = jy + 621;
  let leapJ = -14;
  let jp = BREAKS[0];
  let jm = 0;
  let jump = 0;
  let leap = 0;
  let leapG = 0;
  let march = 0;
  let n = 0;
  let i = 0;
  for (i = 1; i < bl; i += 1) {
    jm = BREAKS[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }
  n = jy - jp;
  leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;
  leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  march = 20 + leapJ - leapG;
  if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
  leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;
  return { leap, gy, march };
}

function g2d(gy, gm, gd) {
  let d =
    div((gy + div(gm - 8, 6) + 100100) * 1461, 4) + div(153 * mod(gm + 9, 12) + 2, 5) + gd - 34840408;
  d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  return d;
}

function d2g(jdn) {
  let j = 4 * jdn + 139361631;
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div(mod(j, 1461), 4) * 5 + 308;
  const gd = div(mod(i, 153), 5) + 1;
  const gm = mod(div(i, 153), 12) + 1;
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
  return { gy, gm, gd };
}

export function gregorianToJalali(gy, gm, gd) {
  const jdn = g2d(gy, gm, gd);
  let jy = d2g(jdn).gy - 621;
  const r = jalCal(jy);
  const jdn1f = g2d(r.gy, 3, r.march);
  let k = jdn - jdn1f;
  if (k >= 0) {
    if (k <= 185) return { jy, jm: 1 + div(k, 31), jd: mod(k, 31) + 1 };
    k -= 186;
  } else {
    jy -= 1;
    k += 179;
    if (r.leap === 1) k += 1;
  }
  return { jy, jm: 7 + div(k, 30), jd: mod(k, 30) + 1 };
}

export function jalaliToGregorian(jy, jm, jd) {
  const r = jalCal(jy);
  const jdn = g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
  const g = d2g(jdn);
  return { gy: g.gy, gm: g.gm, gd: g.gd };
}

export function isoToJalali(iso) {
  const d = parseISO(iso);
  if (!d) return null;
  return gregorianToJalali(d.getFullYear(), d.getMonth() + 1, d.getDate());
}

export function jalaliToISO(jy, jm, jd) {
  const g = jalaliToGregorian(+jy, +jm, +jd);
  const p = (n) => String(n).padStart(2, "0");
  return `${g.gy}-${p(g.gm)}-${p(g.gd)}`;
}

const FA_MONTHS = [
  "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
  "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند",
];
const EN_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const FA_WEEKDAYS = ["یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"];

export function formatDate(iso, lang = "fa", calendar = null) {
  const d = parseISO(iso);
  if (!d) return lang === "fa" ? "نامشخص" : "Unknown";
  const useJalali = calendar ? calendar === "jalali" : lang === "fa";
  if (useJalali) {
    const j = gregorianToJalali(d.getFullYear(), d.getMonth() + 1, d.getDate());
    if (lang === "fa") return `${toFaDigits(j.jd)} ${FA_MONTHS[j.jm - 1]} ${toFaDigits(j.jy)}`;
    return `${EN_MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()} (AP ${j.jy}/${j.jm}/${j.jd})`;
  }
  if (lang === "fa") {
    return `${toFaDigits(d.getDate())} ${EN_MONTHS[d.getMonth()]} ${toFaDigits(d.getFullYear())}`;
  }
  return `${d.getDate()} ${EN_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatShortDate(iso, lang = "fa", calendar = null) {
  const d = parseISO(iso);
  if (!d) return lang === "fa" ? "نامشخص" : "Unknown";
  const useJalali = calendar ? calendar === "jalali" : lang === "fa";
  if (useJalali) {
    const j = gregorianToJalali(d.getFullYear(), d.getMonth() + 1, d.getDate());
    const p = (n) => String(n).padStart(2, "0");
    return lang === "fa"
      ? toFaDigits(`${j.jy}/${p(j.jm)}/${p(j.jd)}`)
      : `${j.jy}/${p(j.jm)}/${p(j.jd)}`;
  }
  return lang === "fa"
    ? toFaDigits(`${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}`)
    : `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}`;
}

export function formatDateTime(iso, time, timezone, lang = "fa", calendar = null) {
  const base = formatDate(iso, lang, calendar);
  if (!time) return base;
  return `${base} · ${lang === "fa" ? toFaDigits(time) : time}${timezone ? ` (${timezone})` : ""}`;
}

export function weekdayName(iso, lang = "fa") {
  const d = parseISO(iso);
  if (!d) return "";
  return lang === "fa" ? FA_WEEKDAYS[d.getDay()] : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()];
}

// First day of month grid (Saturday in fa/jalali, Sunday otherwise).
export function monthGrid(year, month, lang = "fa", calendar = "jalali") {
  // year/month are in the chosen calendar (1-based month)
  const daysInMonth =
    calendar === "jalali"
      ? month <= 6
        ? 31
        : month <= 11
          ? 30
          : isJalaliLeap(year)
            ? 30
            : 29
      : new Date(year, month, 0).getDate();
  const firstISO =
    calendar === "jalali"
      ? jalaliToISO(year, month, 1)
      : `${year}-${String(month).padStart(2, "0")}-01`;
  const first = parseISO(firstISO);
  const startDow = lang === "fa" ? (first.getDay() + 1) % 7 : first.getDay();
  return { daysInMonth, startDow, firstISO };
}

function isJalaliLeap(jy) {
  return jalCal(jy).leap === 0;
}

export function todayInCalendar(lang = "fa", calendar = "jalali") {
  const d = clockDate();
  const iso = localDate(d);
  if (calendar === "jalali") {
    const j = gregorianToJalali(d.getFullYear(), d.getMonth() + 1, d.getDate());
    return { year: j.jy, month: j.jm, day: j.jd, iso };
  }
  return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), iso };
}

export function monthLabel(year, month, lang = "fa", calendar = "jalali") {
  if (calendar === "jalali") {
    return lang === "fa"
      ? `${FA_MONTHS[month - 1]} ${toFaDigits(year)}`
      : `${["Farvardin", "Ordibehesht", "Khordad", "Tir", "Mordad", "Shahrivar", "Mehr", "Aban", "Azar", "Dey", "Bahman", "Esfand"][month - 1]} ${year} AP`;
  }
  return lang === "fa" ? `${EN_MONTHS[month - 1]} ${toFaDigits(year)}` : `${EN_MONTHS[month - 1]} ${year}`;
}

// ---- ICS ------------------------------------------------------------------
function icsEscape(s) {
  return String(s).replace(/\\/g, "\\\\").replace(/,/g, "\\,").replace(/;/g, "\\;").replace(/\r?\n/g, "\\n");
}

export function toICSDate(iso) {
  return String(iso).replaceAll("-", "");
}

export function buildICS(events) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//PajouhNama//Research Calendar//FA",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];
  const seen = new Set();
  for (const ev of events) {
    if (!ev || !ev.date || seen.has(ev.uid)) continue;
    seen.add(ev.uid);
    const iso = ev.date.slice(0, 10);
    lines.push("BEGIN:VEVENT");
    lines.push(`UID:${icsEscape(ev.uid)}@pajouhnama.local`);
    lines.push(`DTSTAMP:${stamp}`);
    if (ev.time && /^\d{2}:\d{2}$/.test(ev.time)) {
      const t = ev.time.replace(":", "") + "00";
      if (ev.timezone) {
        lines.push(`DTSTART;TZID=${ev.timezone}:${toICSDate(iso)}T${t}`);
        lines.push(`DTEND;TZID=${ev.timezone}:${toICSDate(iso)}T${t}`);
      } else {
        lines.push(`DTSTART:${toICSDate(iso)}T${t}`);
        lines.push(`DTEND:${toICSDate(iso)}T${t}`);
      }
    } else {
      lines.push(`DTSTART;VALUE=DATE:${toICSDate(iso)}`);
      lines.push(`DTEND;VALUE=DATE:${toICSDate(iso)}`);
    }
    lines.push(`SUMMARY:${icsEscape(ev.title || "PajouhNama")}`);
    if (ev.description) lines.push(`DESCRIPTION:${icsEscape(ev.description)}`);
    if (ev.url && /^https?:\/\//.test(ev.url)) lines.push(`URL:${ev.url}`);
    if (ev.reminderDays != null) {
      lines.push("BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${icsEscape(ev.title || "Reminder")}`, `TRIGGER:-P${Math.max(0, +ev.reminderDays)}D`, "END:VALARM");
    }
    lines.push("END:VEVENT");
  }
  lines.push("END:VCALENDAR", "");
  return lines.join("\r\n");
}

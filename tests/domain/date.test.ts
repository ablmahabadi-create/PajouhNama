import { describe, expect, it } from "vitest";
import {
  addDays,
  buildICS,
  formatLongDate,
  formatShortDate,
  gregorianToJalali,
  isoToJalali,
  jalaliToGregorian,
  jalaliToISODate,
  monthGrid,
  monthLabel,
  parseDateInput,
  toEnglishDigits,
  toPersianDigits,
  weekdayLabels,
} from "@/domain/date";

describe("Jalali/Gregorian conversion", () => {
  it("converts known leap-year boundaries", () => {
    expect(jalaliToISODate(1399, 12, 30)).toBe("2021-03-20");
    expect(jalaliToISODate(1403, 12, 30)).toBe("2025-03-20");
    expect(jalaliToISODate(1404, 1, 1)).toBe("2025-03-21");
    expect(jalaliToISODate(1404, 12, 30)).toBeNull();
  });

  it("round-trips Gregorian dates", () => {
    const jalali = gregorianToJalali(2025, 3, 21);
    expect(jalali).toEqual({ jy: 1404, jm: 1, jd: 1 });
    expect(isoToJalali("2025-03-21")).toEqual({ jy: 1404, jm: 1, jd: 1 });
    expect(jalaliToGregorian(1404, 1, 1)).toEqual({ gy: 2025, gm: 3, gd: 21 });
  });

  it("rejects invalid input instead of producing NaN dates", () => {
    expect(isoToJalali("not-a-date")).toBeNull();
    expect(jalaliToISODate(1404, 13, 1)).toBeNull();
    expect(jalaliToISODate(1404, 2, 31)).toBe("2025-05-21"); // Ordibehesht has 31 days
    expect(jalaliToISODate(1404, 7, 31)).toBeNull(); // Mehr has 30 days
  });
});

describe("digit sets", () => {
  it("normalizes Persian, Arabic and Latin digits", () => {
    expect(toEnglishDigits("۱۴۰۴-۰۱-۰۱")).toBe("1404-01-01");
    expect(toEnglishDigits("١٤٠٤/٠١/٠١")).toBe("1404/01/01");
    expect(toPersianDigits(1404)).toBe("۱۴۰۴");
  });

  it("parses all three digit sets in the shared input", () => {
    expect(parseDateInput("1404-01-01", "jalali")).toBe("2025-03-21");
    expect(parseDateInput("۱۴۰۴-۰۱-۰۱", "jalali")).toBe("2025-03-21");
    expect(parseDateInput("١٤٠٤-٠١-٠١", "jalali")).toBe("2025-03-21");
    expect(parseDateInput("2025-03-21", "gregorian")).toBe("2025-03-21");
    expect(parseDateInput("1404-13-01", "jalali")).toBeNull();
  });
});

describe("calendar grids", () => {
  it("renders Farvardin with 31 days and the Farvardin month name", () => {
    const grid = monthGrid(1404, 1, "jalali");
    const days = grid.cells.filter((cell) => cell !== null);
    expect(days).toHaveLength(31);
    expect(days[0].day).toBe(1);
    expect(days.at(-1)?.day).toBe(31);
    expect(monthLabel(1404, 1, "fa", "jalali")).toContain("فروردین");
    expect(monthLabel(1404, 1, "en", "jalali")).toContain("Farvardin");
  });

  it("renders 30 days for a non-leap Esfand and 29 for Gregorian February", () => {
    expect(monthGrid(1404, 12, "jalali").cells.filter(Boolean)).toHaveLength(29);
    expect(monthGrid(1403, 12, "jalali").cells.filter(Boolean)).toHaveLength(30);
    expect(monthGrid(2025, 2, "gregorian").cells.filter(Boolean)).toHaveLength(28);
  });

  it("uses locale-aware weekday labels", () => {
    expect(weekdayLabels("fa", "jalali")[0]).toBeTruthy();
    expect(weekdayLabels("en", "gregorian")).toHaveLength(7);
  });
});

describe("formatting and ICS", () => {
  it("formats dates in both calendars and locales", () => {
    expect(formatShortDate("2025-03-21", "fa")).toContain("۱۴۰۴");
    expect(formatShortDate("2025-03-21", "en", "gregorian")).toContain("2025");
    expect(formatLongDate("2025-03-21", "fa", "jalali")).toContain("فروردین");
  });

  it("adds days across month boundaries", () => {
    expect(addDays("2025-03-31", 1)).toBe("2025-04-01");
  });

  it("renders Farvardin 1404 as six Saturday-first rows including day 31", () => {
    const grid = monthGrid(1404, 1, "jalali");
    expect(grid.cells).toHaveLength(42);
    expect(grid.cells.slice(0, 6).every((cell) => cell === null)).toBe(true);
    expect(grid.cells[6]?.day).toBe(1);
    expect(grid.cells.filter((cell) => cell !== null).at(-1)?.day).toBe(31);
  });

  it("builds an all-day ICS event with a next-day DTEND", () => {
    const ics = buildICS([{ uid: "nowruz", title: "Nowruz", date: "2025-03-21" }], new Date("2025-01-01T00:00:00Z"));
    expect(ics).toContain("DTSTART;VALUE=DATE:20250321");
    expect(ics).toContain("DTEND;VALUE=DATE:20250322");
  });

  it("builds a valid ICS file with escaping and CRLF lines", () => {
    const ics = buildICS([
      { uid: "opp-1", title: "Grant, 2025", date: "2025-04-01", description: "Line one\nLine two" },
    ], new Date("2025-01-01T00:00:00Z"));
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("BEGIN:VEVENT");
    expect(ics).toContain("UID:opp-1");
    expect(ics).toContain("DTSTART;VALUE=DATE:20250401");
    expect(ics).toContain("Grant\\, 2025");
    expect(ics).toContain("\r\n");
    expect(ics.trim().endsWith("END:VCALENDAR")).toBe(true);
  });
});

"use client";

import * as React from "react";
import {
  formatLongDate,
  formatShortDate,
  isoToJalali,
  monthGrid,
  monthLabel,
  parseDateInput,
  todayISO,
  weekdayLabels,
  type CalendarKind,
} from "@/domain/date";
import type { Locale } from "@/domain/types";

interface JalaliDatePickerProps {
  id?: string;
  name?: string;
  label: string;
  value?: string;
  onChange?: (iso: string) => void;
  locale?: Locale;
  calendar?: CalendarKind;
  min?: string;
  max?: string;
  required?: boolean;
  className?: string;
}

interface ViewMonth {
  year: number;
  month: number;
}

function initialView(iso: string, calendar: CalendarKind): ViewMonth {
  const value = iso || todayISO();
  if (calendar === "jalali") {
    const jalali = isoToJalali(value);
    if (jalali) return { year: jalali.jy, month: jalali.jm };
  } else {
    const [year, month] = value.split("-").map(Number);
    if (year && month) return { year, month };
  }
  const now = new Date();
  return calendar === "jalali" ? { year: 1404, month: 1 } : { year: now.getFullYear(), month: now.getMonth() + 1 };
}

export function JalaliDatePicker({
  id,
  name,
  label,
  value = "",
  onChange,
  locale = "fa",
  calendar = "jalali",
  min,
  max,
  required = false,
  className = "",
}: JalaliDatePickerProps) {
  const reactId = React.useId();
  const inputId = id || `date-${reactId}`;
  const [activeCalendar, setActiveCalendar] = React.useState<CalendarKind>(calendar);
  const [selected, setSelected] = React.useState(value);
  const [display, setDisplay] = React.useState(() => formatShortDate(value, locale, calendar));
  const [open, setOpen] = React.useState(false);
  const [error, setError] = React.useState("");
  const [view, setView] = React.useState<ViewMonth>(() => initialView(value, calendar));
  const rootRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setSelected(value);
    setDisplay(formatShortDate(value, locale, activeCalendar));
  }, [value, locale, activeCalendar]);

  React.useEffect(() => {
    setActiveCalendar(calendar);
  }, [calendar]);

  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        document.getElementById(inputId)?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, inputId]);

  const commit = (iso: string, close = true) => {
    if (!iso) {
      setSelected("");
      setDisplay("");
      setError("");
      onChange?.("");
      if (close) setOpen(false);
      return;
    }
    if (min && iso < min) {
      setError(locale === "fa" ? "تاریخ از حداقل مجاز زودتر است." : "Date is before the minimum.");
      return;
    }
    if (max && iso > max) {
      setError(locale === "fa" ? "تاریخ از حداکثر مجاز دیرتر است." : "Date is after the maximum.");
      return;
    }
    setSelected(iso);
    setDisplay(formatShortDate(iso, locale, activeCalendar));
    setError("");
    onChange?.(iso);
    if (close) setOpen(false);
  };

  const parseAndCommit = () => {
    if (!display.trim()) {
      commit("");
      return;
    }
    const parsed = parseDateInput(display, activeCalendar);
    if (!parsed) {
      setError(locale === "fa" ? "تاریخ معتبر نیست؛ مثال: ۱۴۰۴/۰۱/۰۱" : "Invalid date; for example 1404/01/01.");
      return;
    }
    commit(parsed, false);
  };

  const changeCalendar = (next: CalendarKind) => {
    setActiveCalendar(next);
    setView(initialView(selected, next));
    setDisplay(formatShortDate(selected, locale, next));
    setError("");
  };

  const openPicker = () => {
    setView(initialView(selected, activeCalendar));
    setOpen(true);
  };

  const grid = monthGrid(view.year, view.month, activeCalendar);
  const weekdays = weekdayLabels(locale, activeCalendar);
  const moveMonth = (direction: number) => {
    let year = view.year;
    let month = view.month + direction;
    if (month < 1) {
      month = 12;
      year -= 1;
    } else if (month > 12) {
      month = 1;
      year += 1;
    }
    setView({ year, month });
  };

  return (
    <div className={`date-picker ${className}`} ref={rootRef}>
      {name && <input type="hidden" name={name} value={selected} />}
      <label htmlFor={inputId}>{label}</label>
      <div className="date-input-row">
        <input
          id={inputId}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={display}
          required={required}
          placeholder={activeCalendar === "jalali" ? (locale === "fa" ? "۱۴۰۴/۰۱/۰۱" : "1404/01/01") : "2025-03-21"}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          aria-haspopup="dialog"
          onFocus={openPicker}
          onChange={(event) => {
            const next = event.target.value;
            setDisplay(next);
            setError("");
            if (!next.trim()) {
              setSelected("");
              onChange?.("");
              return;
            }
            const parsed = parseDateInput(next, activeCalendar);
            if (parsed) commit(parsed, false);
          }}
          onBlur={parseAndCommit}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              openPicker();
            } else if (event.key === "Enter") {
              event.preventDefault();
              parseAndCommit();
            } else if (event.key === "Escape") {
              setOpen(false);
            }
          }}
        />
        <button
          type="button"
          className="date-open-button"
          onClick={openPicker}
          aria-label={label}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={`${inputId}-popup`}
        >
          📅
        </button>
      </div>
      {error && (
        <p id={`${inputId}-error`} className="field-error" role="alert">
          {error}
        </p>
      )}
      {open && (
        <div className="date-picker-popup" id={`${inputId}-popup`} role="dialog" aria-label={label}>
          <div className="date-picker-toolbar">
            <button type="button" onClick={() => moveMonth(-1)} aria-label={locale === "fa" ? "ماه قبل" : "Previous month"}>
              ‹
            </button>
            <strong>{monthLabel(view.year, view.month, locale, activeCalendar)}</strong>
            <button type="button" onClick={() => moveMonth(1)} aria-label={locale === "fa" ? "ماه بعد" : "Next month"}>
              ›
            </button>
          </div>
          <div className="calendar-switch" aria-label={locale === "fa" ? "نوع تقویم" : "Calendar type"}>
            <button type="button" aria-pressed={activeCalendar === "jalali"} onClick={() => changeCalendar("jalali")}>
              {locale === "fa" ? "شمسی" : "Jalali"}
            </button>
            <button type="button" aria-pressed={activeCalendar === "gregorian"} onClick={() => changeCalendar("gregorian")}>
              {locale === "fa" ? "میلادی" : "Gregorian"}
            </button>
            <button
              type="button"
              onClick={() => {
                const today = todayISO();
                setView(initialView(today, activeCalendar));
                commit(today, false);
              }}
            >
              {locale === "fa" ? "امروز" : "Today"}
            </button>
            <button
              type="button"
              onClick={() => {
                setDisplay("");
                commit("");
              }}
            >
              {locale === "fa" ? "پاک کردن" : "Clear"}
            </button>
          </div>
          <div className="calendar-grid" role="grid">
            {weekdays.map((day) => (
              <span key={day} role="columnheader">
                {day}
              </span>
            ))}
            {grid.cells.map((cell, index) =>
              cell ? (
                <button
                  type="button"
                  role="gridcell"
                  key={cell.iso}
                  className={selected === cell.iso ? "is-selected" : ""}
                  aria-selected={selected === cell.iso}
                  aria-label={formatLongDate(cell.iso, locale, activeCalendar)}
                  disabled={Boolean((min && cell.iso < min) || (max && cell.iso > max))}
                  onClick={() => commit(cell.iso)}
                >
                  {locale === "fa" ? cell.day.toLocaleString("fa-IR") : cell.day}
                </button>
              ) : (
                <span key={`empty-${index}`} role="gridcell" aria-disabled="true" />
              ),
            )}
          </div>
          <p className="date-picker-hint">
            {locale === "fa"
              ? "برای ورود دستی از ارقام فارسی، عربی یا لاتین استفاده کنید."
              : "Manual entry accepts Persian, Arabic, and Latin digits."}
          </p>
        </div>
      )}
    </div>
  );
}

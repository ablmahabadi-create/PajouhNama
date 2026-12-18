// Shared validation helpers. Every form uses these.
import { toEnDigits } from "./date.js";
import { safeUrl } from "./normalize.js";

export function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || "").trim());
}

export function isSafeUrl(value) {
  return !!safeUrl(value);
}

export function isISODate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ""))) return false;
  const d = new Date(value + "T12:00:00");
  return !Number.isNaN(+d) && d.toISOString().startsWith(value);
}

export function parseNumber(value) {
  const s = toEnDigits(String(value ?? "").trim()).replace(/[,٬\s]/g, "");
  if (s === "") return NaN;
  return Number(s);
}

export function lengthBetween(value, min, max) {
  const n = String(value || "").trim().length;
  return n >= min && n <= max;
}

export function requiredFields(data, fields, labels) {
  const errors = {};
  for (const f of fields) {
    const v = data[f];
    if (v == null || String(v).trim() === "") errors[f] = labels?.[f] || "required";
  }
  return errors;
}

export function validateEmailField(data, f, labels) {
  const errors = {};
  if (data[f] && !isEmail(data[f])) errors[f] = labels?.[f] || "invalid email";
  return errors;
}

export function validateUrlField(data, f, labels, required = false) {
  const errors = {};
  const v = String(data[f] || "").trim();
  if (required && !v) errors[f] = labels?.[f] || "required";
  else if (v && !isSafeUrl(v)) errors[f] = labels?.[f] || "invalid url";
  return errors;
}

export function validateAmountRange(min, max) {
  if (min !== "" && min != null && !Number.isNaN(+min) && min < 0) return "negative";
  if (max !== "" && max != null && !Number.isNaN(+max) && max < 0) return "negative";
  if (min !== "" && min != null && max !== "" && max != null && !Number.isNaN(+min) && !Number.isNaN(+max) && +min > +max) return "min>max";
  return "";
}

export function validateDateRange(start, end) {
  if (start && !isISODate(start)) return "invalid";
  if (end && !isISODate(end)) return "invalid";
  if (start && end && start > end) return "start>end";
  return "";
}

export function validatePercentage(value) {
  if (value === "" || value == null) return "";
  const n = parseNumber(value);
  if (!Number.isFinite(n) || n < 0 || n > 100) return "percent";
  return "";
}

export function escapeCsvCell(value) {
  let s = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  if (/[",\r\n]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
  return "\uFEFF" + s;
}

export function csvLine(cells) {
  return cells.map(escapeCsvCell).join(",");
}

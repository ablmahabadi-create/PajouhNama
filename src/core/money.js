// Money formatting. No currency conversion is performed anywhere.
import { CURRENCIES } from "../config.js";
import { toFaDigits } from "./date.js";

export function formatNumber(n, lang = "fa") {
  const s = Number(n).toLocaleString("en-US");
  return lang === "fa" ? toFaDigits(s) : s;
}

export function currencyLabel(code, lang = "fa") {
  const c = CURRENCIES[code];
  if (!c) return code || "";
  return lang === "fa" ? c.fa : c.en;
}

export function currencySymbol(code, lang = "fa") {
  const c = CURRENCIES[code];
  if (!c) return code || "";
  return lang === "fa" ? c.symbolFa : c.symbolEn;
}

export function formatMoneyValue(amount, currency, lang = "fa") {
  if (amount == null || Number.isNaN(+amount)) return lang === "fa" ? "اعلام‌نشده" : "Not stated";
  const num = formatNumber(amount, lang);
  const sym = currencySymbol(currency, lang);
  if (lang === "fa") return `${num} ${sym}`;
  if (["$", "€", "£", "CA$", "A$", "¥", "CN¥", "₩", "₺", "₹"].includes(sym)) return `${sym}${num}`;
  return `${num} ${sym}`;
}

// Returns a structured, locale-ready description of an opportunity's funding.
// Keeps per-project amounts separate from total program budget.
export function fundingSummary(record, lang = "fa") {
  const r = record || {};
  const unknown = lang === "fa" ? "اعلام‌نشده" : "Not stated";
  const na = lang === "fa" ? "مشمول نمی‌شود" : "Not applicable";
  if (r.fundingStatus === "unknown" || (r.fixedAmount == null && r.minAmount == null && r.maxAmount == null)) {
    if (r.amountStatus === "not-applicable") return { kind: "na", text: na };
    return { kind: "unknown", text: unknown };
  }
  const cur = r.currency;
  const curLabel = currencyLabel(cur, lang);
  if (r.fixedAmount != null) {
    if (+r.fixedAmount === 0) {
      return { kind: "zero", text: lang === "fa" ? "بدون حمایت نقدی (صفر)" : "No cash funding (zero)", note: r.supportType };
    }
    return {
      kind: "fixed",
      text: `${formatMoneyValue(r.fixedAmount, cur, lang)}${lang === "fa" ? " (مبلغ ثابت)" : " (fixed)"}`,
      currency: cur,
    };
  }
  if (r.minAmount != null && r.maxAmount != null) {
    if (+r.minAmount === +r.maxAmount) return { kind: "fixed", text: formatMoneyValue(r.minAmount, cur, lang), currency: cur };
    return {
      kind: "range",
      text: lang === "fa"
        ? `از ${formatMoneyValue(r.minAmount, cur, lang)} تا ${formatMoneyValue(r.maxAmount, cur, lang)}`
        : `${formatMoneyValue(r.minAmount, cur, lang)} – ${formatMoneyValue(r.maxAmount, cur, lang)}`,
      currency: cur,
    };
  }
  if (r.maxAmount != null) {
    return {
      kind: "max",
      text: lang === "fa"
        ? `تا سقف ${formatMoneyValue(r.maxAmount, cur, lang)}`
        : `Up to ${formatMoneyValue(r.maxAmount, cur, lang)}`,
      currency: cur,
    };
  }
  if (r.minAmount != null) {
    return {
      kind: "min",
      text: lang === "fa"
        ? `از ${formatMoneyValue(r.minAmount, cur, lang)}`
        : `From ${formatMoneyValue(r.minAmount, cur, lang)}`,
      currency: cur,
    };
  }
  return { kind: "unknown", text: unknown };
}

export function programBudgetText(record, lang = "fa") {
  if (record?.totalProgramBudget == null) return lang === "fa" ? "اعلام‌نشده" : "Not stated";
  return `${formatMoneyValue(record.totalProgramBudget, record.currency, lang)}${lang === "fa" ? " (بودجه کل برنامه)" : " (total program budget)"}`;
}

// Comparable amount for sorting/filtering: only per-project amounts of a single
// currency are comparable. Returns null when not comparable.
export function comparableAmount(record) {
  if (!record || record.fundingStatus === "unknown") return null;
  if (record.amountStatus === "not-applicable") return null;
  const cur = record.currency;
  if (!cur) return null;
  const vals = [];
  if (record.fixedAmount != null) vals.push(+record.fixedAmount);
  if (record.minAmount != null) vals.push(+record.minAmount);
  if (record.maxAmount != null) vals.push(+record.maxAmount);
  if (!vals.length) return null;
  return { currency: cur, min: Math.min(...vals), max: Math.max(...vals), value: Math.max(...vals) };
}

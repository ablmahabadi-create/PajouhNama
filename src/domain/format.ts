import { label } from "./catalog";
import type { Country, Discipline, Locale, Opportunity, Organization } from "./types";

const CURRENCY_NAMES: Record<string, LocalizedName> = {
  IRR: { fa: "ریال", en: "IRR" },
  IRT: { fa: "تومان", en: "IRT" },
  USD: { fa: "دلار آمریکا", en: "USD" },
  EUR: { fa: "یورو", en: "EUR" },
  GBP: { fa: "پوند", en: "GBP" },
  CAD: { fa: "دلار کانادا", en: "CAD" },
  AUD: { fa: "دلار استرالیا", en: "AUD" },
  JPY: { fa: "ین", en: "JPY" },
  CHF: { fa: "فرانک سوئیس", en: "CHF" },
  CNY: { fa: "یوان", en: "CNY" },
};

interface LocalizedName {
  fa: string;
  en: string;
}

const STATUS: Record<string, LocalizedName> = {
  open: { fa: "باز", en: "Open" },
  upcoming: { fa: "آتی", en: "Upcoming" },
  rolling: { fa: "پذیرش مستمر", en: "Rolling" },
  closed: { fa: "بسته", en: "Closed" },
  cancelled: { fa: "لغوشده", en: "Cancelled" },
  suspended: { fa: "تعلیق‌شده", en: "Suspended" },
  verified: { fa: "تأییدشده", en: "Verified" },
  needs_review: { fa: "نیازمند بازبینی", en: "Needs review" },
  conflicting: { fa: "متعارض", en: "Conflicting" },
  outdated: { fa: "قدیمی", en: "Outdated" },
};

const TYPE_NAMES: Record<string, LocalizedName> = {
  grant: { fa: "گرنت", en: "Grant" },
  custom_project: { fa: "پروژه سفارشی", en: "Custom project" },
  research_need: { fa: "نیاز پژوهشی", en: "Research need" },
  postdoc: { fa: "پسادکتری", en: "Postdoc" },
  phd_position: { fa: "موقعیت دکتری", en: "PhD position" },
  master_thesis: { fa: "پایان‌نامه کارشناسی ارشد", en: "Master's thesis" },
  phd_thesis: { fa: "رساله دکتری", en: "PhD thesis" },
  fellowship: { fa: "فلوشیپ", en: "Fellowship" },
  research_travel: { fa: "سفر پژوهشی", en: "Research travel" },
  contract: { fa: "قرارداد پژوهشی", en: "Research contract" },
  other: { fa: "سایر", en: "Other" },
};

function number(value: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US", {
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatAmount(item: Opportunity, locale: Locale): string {
  const unknown = locale === "fa" ? "اعلام نشده" : "Not stated";
  if (item.amountStatus === "not-applicable") return locale === "fa" ? "غیرقابل اعمال" : "Not applicable";
  // An unknown amount is never shown as zero, even if a stray zero exists.
  if (item.amountStatus === "unknown") return unknown;
  const currency = item.currency ? CURRENCY_NAMES[item.currency]?.[locale] || item.currency : "";
  const fixed = item.fixedAmount;
  const min = item.minAmount;
  const max = item.maxAmount;
  if (fixed === null || fixed === undefined) {
    if (min === null || min === undefined) {
      if (max === null || max === undefined) return unknown;
      return `≤ ${number(max, locale)}${currency ? ` ${currency}` : ""}`;
    }
    if (max === null || max === undefined) return `≥ ${number(min, locale)}${currency ? ` ${currency}` : ""}`;
    return `${number(min, locale)}–${number(max, locale)}${currency ? ` ${currency}` : ""}`;
  }
  return `${number(fixed, locale)}${currency ? ` ${currency}` : ""}`;
}

export function formatStatus(value: string | undefined, locale: Locale): string {
  if (!value) return locale === "fa" ? "نامشخص" : "Unknown";
  return STATUS[value]?.[locale] || value;
}

export function formatType(value: string | undefined, locale: Locale): string {
  if (!value) return locale === "fa" ? "نامشخص" : "Unknown";
  return TYPE_NAMES[value]?.[locale] || value.replaceAll("_", " ");
}

export function countryName(country: Country | undefined, locale: Locale, fallback = ""): string {
  return country ? country[locale] : fallback;
}

export function disciplineName(discipline: Discipline | undefined, locale: Locale, fallback = ""): string {
  return discipline ? discipline[locale] : fallback;
}

export function organizationName(organization: Organization | undefined, locale: Locale, fallback = ""): string {
  return organization ? organization[locale] : fallback;
}

export function localized(value: { fa: string; en: string } | undefined, locale: Locale): string {
  return label(value, locale);
}

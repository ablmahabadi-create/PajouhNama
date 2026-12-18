// Central configuration for PajouhNama frontend.
export const APP_VERSION = "2.0.0";
export const APP_NAME = "PajouhNama";

// Feature flags. Admin/editorial surfaces are preserved in src/legacy/admin.js
// but are never linked from the public UI in this phase.
export const FEATURES = {
  admin: false,
  legacyEditor: false,
  analytics: false,
  browserNotifications: true,
};

export const STORAGE = {
  prefix: "pn2:",
  legacyPrefix: "pn-",
  version: 2,
  clockKey: "pn2:clock",
};

export const LIMITS = {
  compareMax: 3,
  compareMin: 2,
  pageSize: 9,
  searchQueryMax: 250,
  textMax: 1500,
  shortMax: 220,
  notesMax: 4000,
  suggestionsMax: 200,
};

export const CURRENCIES = {
  IRR: { fa: "ریال", en: "Iranian rial", symbolFa: "ریال", symbolEn: "IRR", digits: 0 },
  IRT: { fa: "تومان", en: "Iranian toman", symbolFa: "تومان", symbolEn: "toman", digits: 0 },
  USD: { fa: "دلار آمریکا", en: "US dollar", symbolFa: "$", symbolEn: "$", digits: 0 },
  EUR: { fa: "یورو", en: "Euro", symbolFa: "€", symbolEn: "€", digits: 0 },
  GBP: { fa: "پوند", en: "Pound sterling", symbolFa: "£", symbolEn: "£", digits: 0 },
  CAD: { fa: "دلار کانادا", en: "Canadian dollar", symbolFa: "CA$", symbolEn: "CA$", digits: 0 },
  AUD: { fa: "دلار استرالیا", en: "Australian dollar", symbolFa: "A$", symbolEn: "A$", digits: 0 },
  JPY: { fa: "ین", en: "Japanese yen", symbolFa: "¥", symbolEn: "¥", digits: 0 },
  CHF: { fa: "فرانک سوئیس", en: "Swiss franc", symbolFa: "CHF", symbolEn: "CHF", digits: 0 },
  CNY: { fa: "یوان", en: "Chinese yuan", symbolFa: "CN¥", symbolEn: "CN¥", digits: 0 },
  KRW: { fa: "وون", en: "South Korean won", symbolFa: "₩", symbolEn: "₩", digits: 0 },
  TRY: { fa: "لیر", en: "Turkish lira", symbolFa: "₺", symbolEn: "₺", digits: 0 },
  INR: { fa: "روپیه", en: "Indian rupee", symbolFa: "₹", symbolEn: "₹", digits: 0 },
  ZAR: { fa: "راند", en: "South African rand", symbolFa: "R", symbolEn: "R", digits: 0 },
  SEK: { fa: "کرون سوئد", en: "Swedish krona", symbolFa: "kr", symbolEn: "kr", digits: 0 },
};

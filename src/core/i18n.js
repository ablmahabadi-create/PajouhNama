// Internationalisation layer. UI strings live in src/locales/{fa,en}.js;
// bilingual data uses {fa, en} objects resolved by bi().
import fa from "../locales/fa.js";
import en from "../locales/en.js";
import { toFaDigits } from "./date.js";

let lang = "fa";

export function getLang() {
  return lang;
}

export function setLang(next) {
  lang = next === "en" ? "en" : "fa";
  if (typeof document !== "undefined") {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "fa" ? "rtl" : "ltr";
  }
  return lang;
}

export function t(key, vars) {
  const dict = lang === "fa" ? fa : en;
  let s = dict[key];
  if (s == null) s = en[key] ?? fa[key] ?? key;
  if (vars && typeof s === "string") {
    s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? String(vars[k]) : ""));
  }
  return s;
}

export function hasKey(key) {
  return key in fa || key in en;
}

export function bi(value, l = lang) {
  if (value == null) return "";
  if (typeof value === "object") {
    if (Array.isArray(value)) return value.map((v) => bi(v, l)).join(" / ");
    return value[l] || value.fa || value.en || "";
  }
  const s = String(value);
  if (s.includes("|")) {
    const [f, e] = s.split("|");
    return (l === "fa" ? f : e) || f || e || "";
  }
  return s;
}

export function num(n, l = lang) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "—";
  const s = v.toLocaleString("en-US");
  return l === "fa" ? toFaDigits(s) : s;
}

export function dir() {
  return lang === "fa" ? "rtl" : "ltr";
}

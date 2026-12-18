// Internationalisation layer. UI strings live in src/locales/dict.js as
// key -> [Persian, English]; bilingual data uses {fa, en} objects via bi().
import dict from "../locales/dict.js";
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
  const e = dict[key];
  let s;
  if (e == null) s = key;
  else s = lang === "fa" ? e[0] : e[1];
  if (vars && typeof s === "string") {
    s = s.replace(/\{(\w+)\}/g, (_, k) => {
      const v = vars[k];
      if (v == null) return "";
      return typeof v === "number" && lang === "fa" ? toFaDigits(v.toLocaleString("en-US")) : String(v);
    });
  }
  return s;
}

export function hasKey(key) {
  return key in dict;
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

// Translate a catalog label object ({fa, en}).
export function labelOf(obj) {
  if (obj == null) return "";
  return typeof obj === "object" ? obj[lang] || obj.fa || obj.en || "" : String(obj);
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

export const ALL_KEYS = Object.keys(dict);
export { dict };

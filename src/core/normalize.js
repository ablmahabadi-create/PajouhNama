// Text normalization for Persian and English search.
import { toEnDigits } from "./date.js";

const ARABIC_DIACRITICS = /[\u064B-\u0652\u0670\u0640]/g;

export function normalizeFa(input) {
  return String(input || "")
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[ةۀ]/g, "ه")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ی")
    .replace(ARABIC_DIACRITICS, "")
    .replace(/[\u200c\u200d\u200e\u200f\u202a-\u202e]/g, "")
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[^\p{L}\p{N}]+/gu, "")
    .toLowerCase();
}

export function normalizeEn(input) {
  return String(input || "")
    .toLowerCase()
    .replace(/['’`]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "");
}

export function normalize(input) {
  return /[\u0600-\u06FF]/.test(String(input || "")) ? normalizeFa(input) : normalizeEn(input);
}

// Token-level normalization that keeps tokens separate (for "all words").
export function tokenize(input) {
  return String(input || "")
    .replace(/[\u200c]/g, " ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => normalize(w))
    .filter(Boolean);
}

export function hasPersian(s) {
  return /[\u0600-\u06FF]/.test(String(s || ""));
}

// Simple edit-distance helper used only to suggest near terms (no fake AI score).
export function levenshtein(a, b) {
  a = String(a);
  b = String(b);
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  const prev = new Array(n + 1);
  for (let j = 0; j <= n; j += 1) prev[j] = j;
  for (let i = 1; i <= m; i += 1) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= n; j += 1) {
      const tmp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = tmp;
    }
  }
  return prev[n];
}

export function safeUrl(value) {
  try {
    const u = new URL(String(value).trim());
    if (["https:", "http:"].includes(u.protocol) && !u.username && !u.password) return u.href;
  } catch {
    /* ignore */
  }
  return "";
}

export function slugify(input) {
  return String(input || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export { toEnDigits };

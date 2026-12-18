// Hash router. Routes: #/{fa|en}/{path}?query
// Hash routing keeps deep links refreshable/shareable and works from file://.
import { getState, update } from "./store.js";

export function parseHash(hash) {
  let h = String(hash == null ? (typeof location !== "undefined" ? location.hash : "") : hash);
  h = h.replace(/^#/, "");
  if (!h) h = "/fa";
  if (!h.startsWith("/")) h = "/" + h;
  const qi = h.indexOf("?");
  const pathPart = qi >= 0 ? h.slice(0, qi) : h;
  const queryPart = qi >= 0 ? h.slice(qi + 1) : "";
  const segments = pathPart
    .split("/")
    .filter(Boolean)
    .map((s) => {
      try {
        return decodeURIComponent(s);
      } catch {
        return s;
      }
    });
  let lang = "fa";
  if (segments[0] === "en") {
    lang = "en";
    segments.shift();
  } else if (segments[0] === "fa") {
    segments.shift();
  }
  const query = {};
  try {
    const usp = new URLSearchParams(queryPart);
    for (const [k, v] of usp.entries()) query[k] = v;
  } catch {
    /* ignore */
  }
  return { lang, segments, path: "/" + segments.join("/"), query, raw: h };
}

export function buildHash(lang, path, query) {
  const clean = String(path || "").replace(/^\/+/, "");
  let qs = "";
  if (query instanceof URLSearchParams) qs = query.toString();
  else if (query && typeof query === "object") {
    const usp = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) {
      if (v == null || v === "" || v === false) continue;
      if (Array.isArray(v)) {
        if (v.length) usp.set(k, v.join(","));
      } else usp.set(k, String(v));
    }
    qs = usp.toString();
  } else if (typeof query === "string") qs = query.replace(/^\?/, "");
  return `#/${lang}/${clean}${qs ? "?" + qs : ""}`;
}

export function href(path, query, lang) {
  const l = lang || (typeof location !== "undefined" ? currentLang() : "fa");
  return buildHash(l, path, query);
}

function currentLang() {
  try {
    return parseHash(location.hash).lang;
  } catch {
    return "fa";
  }
}

// Navigate to a route in the current language (or a given one).
export function navigate(path, { query, replace = false, lang = null } = {}) {
  const l = lang || currentLang();
  const hash = buildHash(l, path, query);
  if (replace) {
    try {
      history.replaceState(null, "", hash);
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    } catch {
      location.hash = hash;
    }
  } else location.hash = hash;
}

// Replace the current route without adding history entries (filters, sort, page).
export function replaceRoute(path, query, lang = null) {
  const l = lang || currentLang();
  const hash = buildHash(l, path, query);
  try {
    history.replaceState(null, "", hash);
  } catch {
    /* ignore */
  }
}

// Switch language and keep the same page, item, filters and search query.
export function switchLangRoute(nextLang) {
  const cur = parseHash(location.hash);
  const usp = new URLSearchParams();
  for (const [k, v] of Object.entries(cur.query)) usp.set(k, v);
  const hash = buildHash(nextLang, cur.segments.join("/"), usp);
  location.hash = hash;
}

export function onRoute(callback) {
  const handler = () => callback(parseHash(location.hash));
  window.addEventListener("hashchange", handler);
  return () => window.removeEventListener("hashchange", handler);
}

export function ensureLangPrefix() {
  const h = location.hash;
  if (!h || h === "#" || h === "#/") {
    const lang = getState().prefs.lang === "en" ? "en" : "fa";
    try {
      history.replaceState(null, "", `#/${lang}/`);
    } catch {
      location.hash = `#/${lang}/`;
    }
  }
}

export function syncLangPreference(lang) {
  if (getState().prefs.lang !== lang) {
    update(
      (s) => {
        s.prefs.lang = lang;
      },
      { silent: true },
    );
  }
}

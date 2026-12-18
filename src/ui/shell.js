// App chrome: header, mobile drawer, bottom nav, footer, compare bar, theme.
import { t, getLang, bi } from "../core/i18n.js";
import { icon, esc, flagImg } from "../core/dom.js";
import { href, switchLangRoute } from "../core/router.js";
import { getState, update, subscribe } from "../core/store.js";
import { FEATURES, APP_VERSION } from "../config.js";
import { unreadCount, listCompare, toggleSave, isSaved, removeCompare, clearCompare, listSaved } from "../services/personal.js";
import { upcomingReminders } from "../services/actions.js";
import { toast } from "../core/dom.js";

export const LOGO = `<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><circle cx="20" cy="20" r="18.5" fill="var(--navy)"/><circle cx="20" cy="20" r="12" fill="none" stroke="#ffffff" stroke-opacity=".45" stroke-width="1.4"/><path d="M7.5 20h25M20 7.5c-6 5.5-6 19.5 0 25M20 7.5c6 5.5 6 19.5 0 25" fill="none" stroke="#ffffff" stroke-opacity=".45" stroke-width="1.4"/><circle cx="27.5" cy="14" r="4.2" fill="var(--teal-300)"/><circle cx="27.5" cy="14" r="1.6" fill="#0b2b3a"/></svg>`;

const NAV = [
  { key: "nav.search", path: "search" },
  { key: "nav.needs", path: "needs" },
];
const EXPLORE_MENU = [
  { path: "organizations", key: "nav.organizations", icon: "building-2" },
  { path: "countries", key: "nav.countries", icon: "globe" },
  { path: "disciplines", key: "nav.disciplines", icon: "graduation-cap" },
  { path: "programs", key: "nav.programs", icon: "layers" },
  { path: "compare", key: "nav.compare", icon: "git-compare-arrows" },
  { path: "sources", key: "nav.sources", icon: "book-open" },
];
const WORKSPACE_MENU = [
  { path: "saved", key: "nav.saved", icon: "bookmark" },
  { path: "folders", key: "nav.folders", icon: "folder" },
  { path: "saved-searches", key: "nav.savedSearches", icon: "search" },
  { path: "planner", key: "nav.planner", icon: "check-check" },
  { path: "calendar", key: "nav.calendar", icon: "calendar-days" },
  { path: "notifications", key: "nav.notifications", icon: "bell" },
  { path: "history", key: "nav.history", icon: "history" },
  { path: "profile", key: "nav.profile", icon: "user" },
  { path: "settings", key: "nav.settings", icon: "settings" },
];

export function applyTheme() {
  const pref = getState().prefs.theme || "system";
  let effective = pref;
  if (pref === "system") {
    try {
      effective = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    } catch {
      effective = "light";
    }
  }
  document.documentElement.dataset.theme = effective;
  document.documentElement.dataset.themePref = pref;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", effective === "dark" ? "#0c1924" : "#007c70");
  return effective;
}

export function cycleTheme() {
  const order = ["light", "dark", "system"];
  const cur = getState().prefs.theme || "system";
  const next = order[(order.indexOf(cur) + 1) % order.length];
  update((s) => {
    s.prefs.theme = next;
  });
  applyTheme();
  const eff = applyTheme();
  const names = { light: t("common.themeLight"), dark: t("common.themeDark"), system: t("common.themeSystem") };
  toast(`${t("common.theme")}: ${next === "system" && eff !== "system" ? `${names.system} (${eff === "dark" ? names.dark : names.light})` : names[next]}`);
  renderChrome();
}

function isCurrent(route, path) {
  const p = route.segments.join("/");
  if (path === "") return p === "";
  return p === path || p.startsWith(path + "/");
}

function link(path, label, route, cls = "", attrs = "") {
  const cur = isCurrent(route, path) ? " is-current" : "";
  return `<a href="${href(path)}" class="${cls}${cur}" ${attrs}>${label}</a>`;
}

function menuDropdown(label, items, route, menuKey) {
  const inner = items
    .map((i) => `<a href="${href(i.path)}"><span>${icon(i.icon, 18)}</span><span>${esc(t(i.key))}</span></a>`)
    .join("");
  return `<div class="nav-item" data-nav-item>
    <button type="button" class="nav-dropbtn" aria-expanded="false" aria-haspopup="true" data-action="toggle-nav-menu">${esc(label)} ${icon("chevron-down", 15)}</button>
    <div class="nav-menu" role="menu" aria-label="${esc(label)}">${inner}</div>
  </div>`;
}

function renderHeader(route) {
  const lang = getLang();
  const p = getState().personal;
  const unread = unreadCount();
  const compareN = (p.compare || []).length;
  const savedN = listSaved().length;
  const demo = p.demoUser;
  const navHtml = `
    ${link("search", esc(t("nav.search")), route)}
    ${link("needs", esc(t("nav.needs")), route)}
    ${menuDropdown(t("nav.browse"), EXPLORE_MENU, route, "browse")}
    ${menuDropdown(t("nav.workspace"), WORKSPACE_MENU, route, "workspace")}
    <a href="${href("about")}" class="${isCurrent(route, "about") || isCurrent(route, "methodology") || isCurrent(route, "sources") ? "is-current" : ""}">${esc(t("nav.about"))}</a>`;
  const bellLabel = unread ? t("header.notificationCount", { n: unread }) : t("nav.notifications");
  return `<div class="container header-inner">
    <button type="button" class="icon-btn" id="mobile-menu-btn" data-action="open-drawer" aria-label="${esc(t("common.openMenu"))}" aria-controls="mobile-drawer">${icon("menu", 22)}</button>
    <a class="brand" href="${href("")}" aria-label="${esc(t("app.name"))} — ${esc(t("nav.home"))}">${LOGO}<span>${esc(t("app.name"))}<small>${esc(t("app.tagline"))}</small></span></a>
    <nav class="main-nav" aria-label="${esc(t("nav.browse"))}">${navHtml}</nav>
    <div class="header-actions">
      <button type="button" class="icon-btn" data-action="cycle-theme" aria-label="${esc(t("common.theme"))}" title="${esc(t("common.theme"))}">${icon(getState().prefs.theme === "dark" ? "moon" : getState().prefs.theme === "light" ? "sun" : "monitor", 20)}</button>
      <a class="icon-btn" href="${href("compare")}" data-compare-link aria-label="${esc(t("nav.compare"))}${compareN ? ` (${compareN})` : ""}" title="${esc(t("nav.compare"))}">${icon("git-compare-arrows", 20)}${compareN ? `<span class="count-dot">${compareN}</span>` : ""}</a>
      <a class="icon-btn" href="${href("saved")}" aria-label="${esc(t("nav.saved"))}${savedN ? ` (${savedN})` : ""}" title="${esc(t("nav.saved"))}">${icon("bookmark", 20)}</a>
      <a class="icon-btn" href="${href("notifications")}" aria-label="${esc(bellLabel)}" title="${esc(t("nav.notifications"))}">${icon("bell", 20)}${unread ? `<span class="count-dot">${unread}</span>` : ""}</a>
      <button type="button" class="icon-btn" data-action="switch-lang" aria-label="${esc(t("common.switchLang"))}" title="${esc(t("common.switchLang"))}">${icon("languages", 20)}</button>
      ${demo ? `<a class="icon-btn" href="${href("profile")}" aria-label="${esc(t("nav.profile"))}" title="${esc(t("nav.profile"))}">${icon("user", 20)}</a>` : `<a class="btn btn-outline btn-sm header-cta" href="${href("login")}">${icon("log-in", 16)} ${esc(t("nav.login"))}</a>`}
    </div>
  </div>`;
}

function renderDrawer(route) {
  const lang = getLang();
  const demo = getState().personal.demoUser;
  const ws = WORKSPACE_MENU.map((i) => `<a href="${href(i.path)}" data-drawer-close>${icon(i.icon, 18)} ${esc(t(i.key))}</a>`).join("");
  const ex = EXPLORE_MENU.map((i) => `<a href="${href(i.path)}" data-drawer-close>${icon(i.icon, 18)} ${esc(t(i.key))}</a>`).join("");
  return `<div class="mobile-drawer" id="mobile-drawer" role="dialog" aria-modal="true" aria-label="${esc(t("header.menuTitle"))}" hidden>
    <div class="mobile-drawer-backdrop" data-action="close-drawer"></div>
    <div class="mobile-drawer-panel">
      <div class="mobile-drawer-head">
        <a class="brand" href="${href("")}" data-drawer-close>${LOGO}<span>${esc(t("app.name"))}</span></a>
        <button type="button" class="icon-btn" data-action="close-drawer" aria-label="${esc(t("common.closeMenu"))}">${icon("x", 20)}</button>
      </div>
      <a href="${href("")}" data-drawer-close>${icon("home", 18)} ${esc(t("nav.home"))}</a>
      <a href="${href("search")}" data-drawer-close>${icon("search", 18)} ${esc(t("nav.search"))}</a>
      <a href="${href("needs")}" data-drawer-close>${icon("lightbulb", 18)} ${esc(t("nav.needs"))}</a>
      <a href="${href("submit")}" data-drawer-close>${icon("circle-plus", 18)} ${esc(t("nav.submit"))}</a>
      <div class="mobile-drawer-section">${esc(t("nav.browse"))}</div>
      ${ex}
      <div class="mobile-drawer-section">${esc(t("nav.workspace"))}</div>
      ${ws}
      <div class="mobile-drawer-section">${esc(t("nav.about"))}</div>
      <a href="${href("methodology")}" data-drawer-close>${icon("book-open", 18)} ${esc(t("nav.methodology"))}</a>
      <a href="${href("sources")}" data-drawer-close>${icon("book-open", 18)} ${esc(t("nav.sources"))}</a>
      <a href="${href("coverage")}" data-drawer-close>${icon("chart-bar", 18)} ${esc(t("nav.coverage"))}</a>
      <a href="${href("help")}" data-drawer-close>${icon("circle-help", 18)} ${esc(t("nav.help"))}</a>
      <a href="${href("contact")}" data-drawer-close>${icon("mail", 18)} ${esc(t("nav.contact"))}</a>
      <div class="mobile-drawer-section">${esc(t("footer.legal"))}</div>
      <a href="${href("privacy")}" data-drawer-close>${icon("shield-check", 18)} ${esc(t("nav.privacy"))}</a>
      <a href="${href("terms")}" data-drawer-close>${icon("file-text", 18)} ${esc(t("nav.terms"))}</a>
      <a href="${href("accessibility")}" data-drawer-close>${icon("users", 18)} ${esc(t("nav.accessibility"))}</a>
      <a href="${href("data-rights")}" data-drawer-close>${icon("lock", 18)} ${esc(t("nav.dataRights"))}</a>
      <div class="mobile-drawer-section">${esc(demo ? t("header.demoUser") : t("nav.login"))}</div>
      ${demo ? `<a href="${href("profile")}" data-drawer-close>${icon("user", 18)} ${esc(demo.name || t("header.demoUser"))} <span class="demo-chip">${esc(t("app.demoBadge"))}</span></a>` : `<a href="${href("login")}" data-drawer-close>${icon("log-in", 18)} ${esc(t("nav.login"))}</a><a href="${href("register")}" data-drawer-close>${icon("user", 18)} ${esc(t("nav.register"))}</a>`}
    </div>
  </div>`;
}

function renderBottomNav(route) {
  const unread = unreadCount();
  const items = [
    { path: "", key: "bottom.home", icon: "home" },
    { path: "search", key: "bottom.search", icon: "search" },
    { path: "saved", key: "bottom.saved", icon: "bookmark" },
    { path: "calendar", key: "bottom.calendar", icon: "calendar-days" },
  ];
  const links = items
    .map((i) => `<a href="${href(i.path)}" class="${isCurrent(route, i.path) ? "is-current" : ""}">${icon(i.icon, 21)}<span>${esc(t(i.key))}</span></a>`)
    .join("");
  return `${links}<a href="#" role="button" data-action="open-drawer" class="${unread ? "has-dot" : ""}">${icon("menu", 21)}<span>${esc(t("bottom.menu"))}</span>${unread ? `<span class="count-dot">${unread}</span>` : ""}</a>`;
}

function renderFooter() {
  const y = new Date().getFullYear();
  const col = (title, links) => `<div><h3>${esc(title)}</h3><ul>${links.map((l) => `<li><a href="${href(l.path)}">${esc(t(l.key))}</a></li>`).join("")}</ul></div>`;
  return `<div class="container">
    <div class="footer-grid">
      <div class="footer-brand">
        <a class="brand" href="${href("")}">${LOGO}<span>${esc(t("app.name"))}</span></a>
        <p>${esc(t("footer.about"))}</p>
      </div>
      ${col(t("footer.explore"), [{ path: "search", key: "nav.search" }, { path: "needs", key: "nav.needs" }, { path: "organizations", key: "nav.organizations" }, { path: "countries", key: "nav.countries" }, { path: "disciplines", key: "nav.disciplines" }, { path: "programs", key: "nav.programs" }])}
      ${col(t("footer.workspace"), [{ path: "saved", key: "nav.saved" }, { path: "folders", key: "nav.folders" }, { path: "saved-searches", key: "nav.savedSearches" }, { path: "planner", key: "nav.planner" }, { path: "calendar", key: "nav.calendar" }, { path: "settings", key: "nav.settings" }])}
      ${col(t("footer.aboutCol"), [{ path: "about", key: "nav.aboutUs" }, { path: "methodology", key: "nav.methodology" }, { path: "sources", key: "nav.sources" }, { path: "coverage", key: "nav.coverage" }, { path: "faq", key: "nav.faq" }, { path: "help", key: "nav.help" }, { path: "contact", key: "nav.contact" }])}
    </div>
    <div class="footer-grid" style="padding-block:0 var(--sp-6); grid-template-columns: 2fr 1fr 1fr">
      <div class="quick-links">
        <a class="chip" href="${href("submit")}">${icon("circle-plus", 15)} ${esc(t("footer.submit"))}</a>
        <a class="chip" href="${href("report")}">${icon("triangle-alert", 15)} ${esc(t("footer.report"))}</a>
        <a class="chip" href="${href("data-rights")}">${icon("lock", 15)} ${esc(t("nav.dataRights"))}</a>
      </div>
      <div><ul><li><a href="${href("privacy")}">${esc(t("nav.privacy"))}</a></li><li><a href="${href("terms")}">${esc(t("nav.terms"))}</a></li></ul></div>
      <div><ul><li><a href="${href("accessibility")}">${esc(t("nav.accessibility"))}</a></li><li><a href="${href("suggest-link")}">${esc(t("nav.suggestLink"))}</a></li></ul></div>
    </div>
    <div class="footer-bottom">
      <span>© ${y} ${esc(t("footer.rights"))} · v${esc(APP_VERSION)}</span>
      <span>${esc(t("footer.demoNote"))}</span>
    </div>
  </div>`;
}

function renderCompareBar() {
  const el = document.getElementById("compare-bar");
  if (!el) return;
  const ids = getState().personal.compare || [];
  if (ids.length < 1) {
    el.innerHTML = "";
    el.hidden = true;
    return;
  }
  const items = listCompare();
  el.hidden = false;
  const names = items.map((r) => bi(getLang() === "fa" ? r.fa : r.en)).join(" · ");
  el.innerHTML = `<div class="compare-bar-inner" role="region" aria-label="${esc(t("nav.compare"))}">
    <span class="compare-names">${items.length} · ${esc(names)}</span>
    <a class="btn btn-primary btn-sm" href="${href("compare")}">${icon("git-compare-arrows", 16)} ${esc(t("nav.compare"))} (${items.length})</a>
    <button type="button" class="icon-btn" data-action="clear-compare" aria-label="${esc(t("common.clearAll"))}" title="${esc(t("common.clearAll"))}">${icon("x", 18)}</button>
  </div>`;
}

export function renderChrome(route) {
  const cur = route || { segments: [] };
  const header = document.getElementById("site-header");
  const footer = document.getElementById("site-footer");
  const drawerHost = document.getElementById("drawer-host");
  const bottom = document.getElementById("bottom-nav");
  if (header) header.innerHTML = renderHeader(cur);
  if (footer) footer.innerHTML = renderFooter();
  if (drawerHost) drawerHost.innerHTML = renderDrawer(cur);
  if (bottom) bottom.innerHTML = renderBottomNav(cur);
  renderCompareBar();
}

export function openDrawer() {
  const d = document.getElementById("mobile-drawer");
  if (!d) return;
  d.hidden = false;
  const first = d.querySelector("button, a");
  if (first) first.focus();
  document.addEventListener("keydown", drawerKeys);
}
export function closeDrawer() {
  const d = document.getElementById("mobile-drawer");
  if (!d) return;
  d.hidden = true;
  document.removeEventListener("keydown", drawerKeys);
}
function drawerKeys(e) {
  if (e.key === "Escape") closeDrawer();
}

// Global binding for chrome interactions (called once from main.js).
export function bindChrome() {
  subscribe(() => renderCompareBar());
  document.addEventListener("click", (e) => {
    const navBtn = e.target.closest('[data-action="toggle-nav-menu"]');
    if (navBtn) {
      const item = navBtn.closest("[data-nav-item]");
      const open = item.classList.toggle("is-open");
      navBtn.setAttribute("aria-expanded", String(open));
      return;
    }
    if (!e.target.closest("[data-nav-item]")) {
      document.querySelectorAll("[data-nav-item].is-open").forEach((el) => {
        el.classList.remove("is-open");
        el.querySelector(".nav-dropbtn")?.setAttribute("aria-expanded", "false");
      });
    }
    if (e.target.closest('[data-action="open-drawer"]')) {
      e.preventDefault();
      openDrawer();
    } else if (e.target.closest('[data-action="close-drawer"]') || e.target.closest("[data-drawer-close]")) {
      closeDrawer();
    } else if (e.target.closest('[data-action="cycle-theme"]')) {
      cycleTheme();
    } else if (e.target.closest('[data-action="switch-lang"]')) {
      switchLangRoute(getLang() === "fa" ? "en" : "fa");
    } else if (e.target.closest('[data-action="clear-compare"]')) {
      clearCompare();
      renderChrome();
    }
  });
  try {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if ((getState().prefs.theme || "system") === "system") applyTheme();
    };
    if (mq.addEventListener) mq.addEventListener("change", onChange);
    else if (mq.addListener) mq.addListener(onChange);
  } catch {
    /* ignore */
  }
}

// ---- Shared quick actions usable from any page ----------------------------
export function bindQuickActions() {
  document.addEventListener("click", (e) => {
    const saveBtn = e.target.closest('[data-action="toggle-save"]');
    if (saveBtn) {
      e.preventDefault();
      const id = saveBtn.dataset.id;
      const now = toggleSave(id);
      toast(now ? t("common.saved") : t("common.unsave"));
      saveBtn.classList.toggle("is-active", now);
      saveBtn.setAttribute("aria-pressed", String(now));
      saveBtn.setAttribute("aria-label", now ? t("card.unsave") : t("card.save"));
      saveBtn.title = now ? t("card.unsave") : t("card.save");
      renderChrome();
      document.dispatchEvent(new CustomEvent("pn:saved-changed", { detail: { id, saved: now } }));
    }
  });
}

export { EXPLORE_MENU, WORKSPACE_MENU };

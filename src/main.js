// PajouhNama v2.0 app bootstrap: routing, theme, chrome, global actions.
import { setLang, t, getLang } from "./core/i18n.js";
import { onRoute, ensureLangPrefix, syncLangPreference, parseHash } from "./core/router.js";
import { initModal, closeModal, toast, announce } from "./core/dom.js";
import { applyTheme, renderChrome, bindChrome, bindQuickActions, closeDrawer, openDrawer } from "./ui/shell.js";
import { refresh, setRefresher, setChromeUpdater, updateChrome, takeRenderOpts } from "./core/refresh.js";
import { subscribe, getState } from "./core/store.js";
import { resolvePage } from "./legacy-pages/index.js";
import { toggleCompare, markNotificationRead } from "./services/personal.js";

let currentRoute = null;
let currentPage = null;
let renderSeq = 0;
const scrollPositions = new Map();

async function handleRoute(route, { initial = false } = {}) {
  const seq = ++renderSeq;
  const renderOpts = takeRenderOpts();
  if (currentRoute && currentRoute.raw !== route.raw) scrollPositions.set(currentRoute.raw, window.scrollY);
  closeDrawer();
  if (document.getElementById("modal")?.open) closeModal({ restore: false });
  const prevPage = currentPage;
  currentRoute = route;
  setLang(route.lang);
  syncLangPreference(route.lang);
  const skip = document.getElementById("skip-link");
  if (skip) skip.textContent = t("common.skipToContent");
  const bottom = document.getElementById("bottom-nav");
  if (bottom) bottom.setAttribute("aria-label", t("header.menuTitle"));
  const main = document.getElementById("main");
  const page = resolvePage(route);
  let html = "";
  try {
    html = await page.render(route);
  } catch (err) {
    console.error("[PajouhNama] page render failed", err);
    html = `<div class="container section"><div class="empty-state"><h1>${t("common.errorTitle")}</h1><p>${t("common.errorText")}</p><p><button type="button" class="btn btn-primary" data-action="reload-page">${t("common.retry")}</button></p></div></div>`;
  }
  if (seq !== renderSeq) return; // a newer navigation won
  if (prevPage && typeof prevPage.unmount === "function") {
    try {
      prevPage.unmount();
    } catch {
      /* ignore */
    }
  }
  currentPage = page;
  main.innerHTML = html;
  renderChrome(route);
  if (typeof page.bind === "function") {
    try {
      page.bind(route, main);
    } catch (err) {
      console.error("[PajouhNama] page bind failed", err);
    }
  }
  const title = typeof page.title === "function" ? page.title(route) : "";
  document.title = title ? `${title} | ${t("app.name")}` : `${t("app.name")} | ${t("app.tagline")}`;
  const mainHeading = main.querySelector("h1");
  if (mainHeading) announce(mainHeading.textContent.trim());
  if (!initial) {
    const keep = renderOpts.keepScroll === true;
    const y = keep ? window.scrollY : scrollPositions.get(route.raw) ?? 0;
    if (!keep || y) window.scrollTo(0, y);
    if (!keep) {
      try {
        main.focus({ preventScroll: true });
      } catch {
        /* ignore */
      }
    }
  }
}

function rerender() {
  if (!currentRoute) return;
  const y = window.scrollY;
  const active = document.activeElement;
  const activeId = active && active.id ? active.id : "";
  const route = currentRoute;
  handleRoute(route, { initial: false }).then(() => {
    window.scrollTo(0, y);
    if (activeId) {
      const el = document.getElementById(activeId);
      if (el) el.focus({ preventScroll: true });
    }
  });
}

function setupGlobalActions() {
  document.addEventListener("click", (e) => {
    if (e.target.closest('[data-action="close-modal"]')) {
      e.preventDefault();
      closeModal();
      return;
    }
    const cmp = e.target.closest('[data-action="toggle-compare"]');
    if (cmp) {
      e.preventDefault();
      const id = cmp.dataset.id;
      const res = toggleCompare(id);
      if (res.full) {
        toast(getLang() === "fa" ? "حداکثر ۳ مورد را می‌توانید هم‌زمان مقایسه کنید." : "You can compare up to 3 items at a time.");
        return;
      }
      toast(res.added ? (getLang() === "fa" ? "به فهرست مقایسه افزوده شد." : "Added to compare.") : (getLang() === "fa" ? "از فهرست مقایسه حذف شد." : "Removed from compare."));
      const onCompare = currentRoute && currentRoute.segments[0] === "compare";
      if (onCompare) rerender();
      else {
        document.querySelectorAll(`[data-action="toggle-compare"][data-id="${CSS.escape(id)}"]`).forEach((b) => {
          b.classList.toggle("is-active", res.added);
          b.setAttribute("aria-pressed", String(res.added));
          b.setAttribute("aria-label", res.added ? t("card.compareOn") : t("card.compare"));
          b.title = b.getAttribute("aria-label");
        });
        updateChrome();
      }
      return;
    }
    if (e.target.closest('[data-action="reload-page"]')) {
      location.reload();
      return;
    }
    if (e.target.closest('[data-action="print-page"]')) {
      try {
        window.print();
      } catch {
        /* ignore */
      }
    }
  });
}

function boot() {
  ensureLangPrefix();
  bindChrome();
  bindQuickActions();
  setupGlobalActions();
  initModal();
  setRefresher(rerender);
  setChromeUpdater(() => {
    if (currentRoute) renderChrome(currentRoute);
  });
  subscribe(() => {
    if (currentRoute) renderChrome(currentRoute);
  });
  onRoute((route) => handleRoute(route, { initial: false }));
  const initialRoute = parseHash(location.hash);
  applyTheme();
  setLang(initialRoute.lang);
  handleRoute(initialRoute, { initial: true });
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();

export { refresh, openDrawer, closeDrawer, markNotificationRead };

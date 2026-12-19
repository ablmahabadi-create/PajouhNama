// Search & results page (Phase 4): full filter panel, chips, sorts, views,
// pagination, URL-synced state, near-topic expansion, save search and CSV export.
import { t, getLang, labelOf, num } from "../core/i18n.js";
import { esc, icon, toast, openModal, closeModal } from "../core/dom.js";
import { href, navigate } from "../core/router.js";
import { getState } from "../core/store.js";
import { setNextRender } from "../core/refresh.js";
import { LIMITS } from "../config.js";
import { searchOpportunities, nearMatchCount, suggestTerms } from "../services/search.js";
import { FILTER_GROUPS, filterLabel, parseFilters, serializeFilters } from "../services/filters.js";
import { createSavedSearch, recordSearch, runSavedSearch } from "../services/personal.js";
import {
  oppCard,
  emptyState,
  pagination,
  openShareModal,
  absLink,
  exportRecords,
  personalStatusOptions,
} from "../ui/components.js";

const SORTS = [
  "relevance", "deadline", "newest", "reviewed", "changed",
  "amountDesc", "amountAsc", "remaining", "alpha", "preference",
];
const VIEWS = ["grid", "list", "compact"];
const DUE = ["", "3", "7", "14", "30", "60", "90"];

const B = (fa, en) => (getLang() === "fa" ? fa : en);
const asArray = (v) => (v == null ? [] : Array.isArray(v) ? v : String(v).split(",").filter(Boolean));

function searchContext(extra = {}) {
  const s = getState();
  return {
    lang: getLang(),
    personal: s.personal,
    tasks: s.personal.tasks,
    eligibility: s.personal.eligibility,
    ...extra,
  };
}

// ---- filter panel ----------------------------------------------------------
function groupHtml(g, params) {
  const vals = asArray(params[g.key]);
  const count = vals.length;
  const entries = Object.entries(g.options || {});
  const searchable = !!g.searchable || entries.length > 10;
  const options = entries.map(([value, label]) => {
    const obj = typeof label === "object" ? label : { fa: String(label), en: String(label) };
    const checked = g.single ? params[g.key] === value : vals.includes(value);
    return `<label class="check ${entries.length > 8 ? "opt" : ""}" data-opt="${esc(value)}" data-text="${esc(`${obj.fa} ${obj.en}`.toLowerCase())}">
      <input type="${g.single ? "radio" : "checkbox"}" name="${esc(g.key)}" value="${esc(value)}" ${checked ? "checked" : ""}>
      <span>${esc(labelOf(obj))}</span>
    </label>`;
  }).join("");
  const more = entries.length > 8
    ? `<button type="button" class="more-btn" data-more-group>${esc(t("common.showMore"))}</button>`
    : "";
  const search = searchable
    ? `<input type="search" class="group-search" data-group-search placeholder="${esc(t("search.filterSearch"))}" aria-label="${esc(t("search.filterGroupSearch"))}">`
    : "";
  return `<details class="filter-group" data-group="${esc(g.key)}" ${count ? "open" : ""}>
    <summary>${esc(labelOf(g.label))}${count ? `<span class="group-count">${count}</span>` : ""}</summary>
    ${search}
    <div class="filter-options">${options}</div>
    ${more}
    ${count ? `<button type="button" class="clear-group" data-clear-group="${esc(g.key)}">${esc(t("search.clearGroup"))}</button>` : ""}
  </details>`;
}

function amountHtml(params) {
  const cur = params.amountCurrency || "";
  const currencies = ["IRR", "IRT", "USD", "EUR", "GBP", "CAD", "AUD", "JPY", "CHF", "CNY"];
  return `<details class="filter-group" data-special="amount">
    <summary>${esc(t("search.filterAmount"))}</summary>
    <div class="stack-sm">
      <label class="field"><span>${esc(t("search.amountCurrency"))}</span>
        <select class="select" data-amt="amountCurrency">
          <option value="">${esc(t("common.all"))}</option>
          ${currencies.map((c) => `<option value="${c}" ${cur === c ? "selected" : ""}>${c}</option>`).join("")}
        </select>
      </label>
      <div class="row row-2">
        <label class="field"><span>${esc(t("search.amountMin"))}</span><input type="number" min="0" inputmode="numeric" class="input ltr" data-amt="amountMin" value="${esc(params.amountMin || "")}"></label>
        <label class="field"><span>${esc(t("search.amountMax"))}</span><input type="number" min="0" inputmode="numeric" class="input ltr" data-amt="amountMax" value="${esc(params.amountMax || "")}"></label>
      </div>
      <p class="small muted">${esc(t("search.amountHint"))}</p>
    </div>
  </details>`;
}

function deadlineHtml(params) {
  const due = String(params.dueWithin || "");
  return `<details class="filter-group" data-special="deadline">
    <summary>${esc(t("search.filterDeadline"))}</summary>
    <div class="stack-sm">
      <label class="field"><span>${esc(t("search.dueWithin"))}</span>
        <select class="select" data-amt="dueWithin">
          ${DUE.map((d) => `<option value="${d}" ${due === d ? "selected" : ""}>${d ? esc(t("common.daysLeft", { n: Number(d) })) : esc(t("search.dueAny"))}</option>`).join("")}
        </select>
      </label>
      <div class="row row-2">
        <label class="field"><span>${esc(t("search.filterDateFrom"))}</span><input type="date" class="input ltr" data-amt="dueFrom" value="${esc(params.dueFrom || "")}"></label>
        <label class="field"><span>${esc(t("search.filterDateTo"))}</span><input type="date" class="input ltr" data-amt="dueTo" value="${esc(params.dueTo || "")}"></label>
      </div>
    </div>
  </details>`;
}

function filterPanelHtml(params, klass = "desktop-filters") {
  const personalGroups = FILTER_GROUPS.filter((g) => g.key.startsWith("personal") || g.key === "fitResult");
  const standardGroups = FILTER_GROUPS.filter((g) => !g.key.startsWith("personal") && g.key !== "fitResult");
  const section = (title, groups) => `<div class="filter-section-title">${esc(title)}</div>${groups.map((g) => groupHtml(g, params)).join("")}`;
  return `<aside class="filter-panel ${klass}" id="filter-panel-${klass}" aria-label="${esc(t("search.filters"))}">
    <div class="filter-panel-head">
      <h2>${icon("sliders-horizontal", 18)} ${esc(t("search.filters"))}</h2>
      <button type="button" class="btn btn-ghost btn-sm" data-clear-all>${esc(t("search.clearFilters"))}</button>
    </div>
    <input type="search" class="filter-search" id="filter-search-global" placeholder="${esc(t("search.filterSearch"))}" aria-label="${esc(t("search.filterGroupSearch"))}">
    ${section(t("search.filters"), standardGroups)}
    ${amountHtml(params)}
    ${deadlineHtml(params)}
    ${section(t("search.personalFilters"), personalGroups)}
    <div class="filter-actions">
      <button type="button" class="btn btn-primary btn-sm" data-apply-filters>${esc(t("search.applyFilters"))}</button>
    </div>
  </aside>`;
}

// ---- chips -----------------------------------------------------------------
function activeChips(params) {
  const chips = [];
  for (const g of FILTER_GROUPS) {
    const vals = asArray(params[g.key]);
    for (const v of vals) {
      const lab = filterLabel(g.key, v);
      chips.push({ key: g.key, value: v, text: lab ? labelOf(lab) : v, group: labelOf(g.label) });
    }
  }
  if (params.q) chips.unshift({ key: "q", value: "", text: `${t("common.search")}: ${params.q}` });
  if (params.amountMin || params.amountMax || params.amountCurrency) {
    chips.push({ key: "amountAll", value: "", text: `${t("search.filterAmount")}: ${params.amountMin || "0"}–${params.amountMax || "∞"} ${params.amountCurrency || ""}`.trim() });
  }
  if (params.dueWithin || params.dueFrom || params.dueTo) {
    chips.push({ key: "deadlineAll", value: "", text: t("search.filterDeadline") });
  }
  if (!chips.length) return "";
  return `<div class="active-filters" aria-label="${esc(t("search.activeFilters"))}">
    <span class="label">${esc(t("search.activeFiltersCount", { n: chips.length }))}:</span>
    ${chips.map((c) => `<button type="button" class="chip chip-closable" data-remove-filter="${esc(c.key)}" data-value="${esc(c.value)}" title="${esc(t("search.removeFilter"))}">${esc(c.text)} ${icon("x", 12)}</button>`).join("")}
    <button type="button" class="btn btn-ghost btn-sm" data-clear-all>${esc(t("search.clearFilters"))}</button>
  </div>`;
}

// ---- page ------------------------------------------------------------------
export function render(route) {
  const params = parseFilters(route.query);
  const view = VIEWS.includes(params.view) ? params.view : "grid";
  const pageSize = Number(getState().prefs.pageSize) || LIMITS.pageSize;
  const page = Math.max(1, Number(params.page) || 1);
  const result = searchOpportunities(params, searchContext());
  const pages = Math.max(1, Math.ceil(result.total / pageSize));
  const current = Math.min(page, pages);
  const items = result.items.slice((current - 1) * pageSize, current * pageSize);
  const near = nearMatchCount(params.q || "", params, searchContext());
  const countText = t("search.resultCount", { n: result.total });

  const sortOptions = SORTS.map((s) => `<option value="${s}" ${(params.sort || (params.q ? "relevance" : "newest")) === s ? "selected" : ""}>${esc(t("search.sort." + s))}</option>`).join("");
  const viewButtons = VIEWS.map((v) => `<button type="button" data-view="${v}" aria-pressed="${view === v}" aria-label="${esc(t("search.view." + v))}" title="${esc(t("search.view." + v))}">${icon(v === "grid" ? "layout-grid" : v === "list" ? "list" : "menu", 17)}</button>`).join("");
  const why = (via) => {
    if (via === "near") return t("search.badgeNear");
    const s = via && via !== "none" ? t("search.via." + via) : "";
    return s && !s.startsWith("search.via.") ? s : "";
  };

  const cards = items.length
    ? items.map((r) => oppCard(r, { view, why: why(r._via) })).join("")
    : emptyState(
        "search",
        t("search.noResultsTitle"),
        params.q ? `${t("search.resultsFor")} «${params.q}» · ${countText}` : t("search.noResultsText"),
        `<div class="stack-sm">
          <p class="small muted">${esc(t("search.noResultsTips"))}</p>
          <div class="row row-wrap">
            <button type="button" class="btn btn-outline btn-sm" data-clear-all>${esc(t("search.tipRemoveFilters"))}</button>
            ${near.count ? `<button type="button" class="btn btn-outline btn-sm" data-expand>${esc(t("search.tipExpand"))} (${near.count})</button>` : ""}
            <a class="btn btn-ghost btn-sm" href="${href("search", { collection: "all" })}">${esc(t("search.tipGoals"))}</a>
          </div>
        </div>`,
      );

  const nearBanner = result.nearConcepts.length && !result.expanded
    ? `<div class="notice notice-info">${icon("sparkles", 17)}<div>
        <b>${esc(t("search.showingNear"))}</b>
        <div class="row row-wrap">
          ${result.nearConcepts.slice(0, 3).map((c) => `<button type="button" class="chip" data-near-term="${esc((c.fa || []).concat(c.en || [])[0] || ""))}">${esc((getLang() === "fa" ? c.fa : c.en)[0] || "")}</button>`).join("")}
          <button type="button" class="btn btn-outline btn-sm" data-expand>${esc(t("search.expandBtn"))}</button>
        </div>
      </div></div>`
    : "";

  const dedupe = result.excludedByDedup
    ? `<p class="small muted">${esc(t("search.dedupeNote"))} (${num(result.excludedByDedup)})</p>`
    : "";

  const recent = (getState().personal.history?.searches || []).slice(0, 4);

  return `<div class="container page-head">
    <h1>${icon("search", 24)} ${esc(t("search.title"))}</h1>
    <p class="muted">${esc(B("جستجوی دوزبانه در فرصت‌ها و نیازهای پژوهشی نمونه. تمام داده‌ها آزمایشی و فقط در همین مرورگر ذخیره می‌شوند.", "Bilingual search across sample opportunities and research needs. All data is fictional and stored only in this browser."))}</p>
  </div>
  <div class="container search-layout">
    ${filterPanelHtml(params)}
    <div class="results-main">
      <form class="search-box search-box-inline" id="results-search" role="search" autocomplete="off">
        <span class="search-icon">${icon("search", 20)}</span>
        <label class="visually-hidden" for="results-q">${esc(t("header.searchLabel"))}</label>
        <input type="search" id="results-q" name="q" value="${esc(params.q || "")}" maxlength="250" placeholder="${esc(t("header.searchPlaceholder"))}" aria-label="${esc(t("header.searchLabel"))}">
        <select class="select" id="results-scope" aria-label="${esc(t("home.searchIn"))}">
          ${[["all", "home.scopeAll"], ["title", "home.scopeTitle"], ["keywords", "home.scopeKeywords"], ["content", "home.scopeContent"], ["id", "home.scopeId"]]
            .map(([v, k]) => `<option value="${v}" ${(params.scopeField || "all") === v ? "selected" : ""}>${esc(t(k))}</option>`).join("")}
        </select>
        <button type="submit" class="btn btn-primary">${icon("search", 17)} ${esc(t("common.search"))}</button>
      </form>
      ${recent.length ? `<div class="search-summary-hints"><span>${esc(t("search.recentSearches"))}:</span>${recent.map((x) => `<button type="button" data-recent="${esc(x.q)}">${esc(x.q)}</button>`).join("")}</div>` : ""}
      <div class="results-toolbar">
        <h2>${esc(params.q ? t("search.resultsFor") + " «" + params.q + "»" : t("search.allOpen"))} <span class="results-count">${esc(countText)}</span></h2>
        <div class="results-controls">
          <label class="visually-hidden" for="results-sort">${esc(t("search.sortLabel"))}</label>
          <select class="select" id="results-sort" aria-label="${esc(t("search.sortLabel"))}">${sortOptions}</select>
          <div class="view-switch" role="group" aria-label="${esc(t("search.view.grid"))}">${viewButtons}</div>
          <button type="button" class="btn btn-outline btn-sm" id="mobile-filter-btn" aria-controls="filter-panel-mobile">${icon("sliders-horizontal", 16)} ${esc(t("search.filters"))}</button>
          <button type="button" class="btn btn-outline btn-sm" data-action="save-search">${icon("bookmark-plus", 16)} ${esc(t("search.savedSearchCta"))}</button>
          <button type="button" class="btn btn-outline btn-sm" data-export>${icon("download", 16)} ${esc(t("search.exportCsvLabel"))}</button>
          <button type="button" class="btn btn-ghost btn-sm" data-share-results>${icon("share-2", 16)} ${esc(t("common.share"))}</button>
        </div>
      </div>
      ${activeChips(params)}
      ${nearBanner}
      ${dedupe}
      <div class="${view === "grid" ? "card-grid" : view === "list" ? "result-list" : "result-compact"}">${cards}</div>
      ${pagination(current, pages, result.total, serializeFilters(params))}
    </div>
  </div>
  <div class="filter-drawer" id="filter-drawer" hidden>
    <div class="filter-drawer-backdrop" data-close-drawer></div>
    <div class="filter-drawer-panel">
      <div class="filter-drawer-head">
        <b>${esc(t("search.filters"))}</b>
        <button type="button" class="icon-btn" data-close-drawer aria-label="${esc(t("search.closeDrawerBtn"))}">${icon("x", 20)}</button>
      </div>
      <div id="filter-panel-mobile"></div>
    </div>
  </div>`;
}

let disposers = [];
function on(target, type, fn) {
  target.addEventListener(type, fn);
  disposers.push(() => target.removeEventListener(type, fn));
}

export function unmount() {
  for (const fn of disposers) {
    try { fn(); } catch { /* ignore */ }
  }
  disposers = [];
}

export function bind(route) {
  unmount();
  const params = parseFilters(route.query);
  const drawer = document.getElementById("filter-drawer");
  const mobileHost = document.getElementById("filter-panel-mobile");
  const desktop = document.querySelector(".filter-panel.desktop-filters");
  const openDrawer = () => {
    if (!drawer || !mobileHost) return;
    if (!mobileHost.children.length && desktop) {
      const clone = desktop.cloneNode(true);
      clone.classList.remove("desktop-filters");
      clone.id = "filter-panel-mobile-inner";
      mobileHost.appendChild(clone);
    }
    drawer.hidden = false;
    document.body.classList.add("has-modal");
    const f = drawer.querySelector("button, input");
    if (f) f.focus();
  };
  const closeDrawer = () => {
    if (!drawer) return;
    drawer.hidden = true;
    document.body.classList.remove("has-modal");
    document.getElementById("mobile-filter-btn")?.focus();
  };
  const mobileBtn = document.getElementById("mobile-filter-btn");
  if (mobileBtn) on(mobileBtn, "click", openDrawer);
  if (drawer) on(drawer, "click", (e) => {
    if (e.target.closest("[data-close-drawer]")) closeDrawer();
  });
  on(document, "keydown", (e) => {
    if (e.key === "Escape" && drawer && !drawer.hidden) closeDrawer();
  });

  const go = (next, keep = true) => {
    if (keep) setNextRender({ keepScroll: true });
    navigate("search", serializeFilters(next), { replace: true });
  };
  const nextParams = () => parseFilters(Object.fromEntries(new URLSearchParams(location.hash.split("?")[1] || "")));

  // Main search form
  const form = document.getElementById("results-search");
  if (form) on(form, "submit", (e) => {
    e.preventDefault();
    const q = (document.getElementById("results-q")?.value || "").trim();
    const scope = document.getElementById("results-scope")?.value || "all";
    const next = { ...nextParams(), q, scopeField: scope === "all" ? "" : scope, page: "" };
    recordSearch(q, getLang());
    setNextRender({ keepScroll: true });
    navigate("search", serializeFilters(next), { replace: true });
  });

  // Sort / view / page size
  const sort = document.getElementById("results-sort");
  if (sort) on(sort, "change", (e) => {
    const next = { ...nextParams(), sort: e.target.value, page: "" };
    go(next);
  });
  document.querySelectorAll("[data-view]").forEach((b) =>
    on(b, "click", () => {
      const next = { ...nextParams(), view: b.dataset.view, page: "" };
      go(next);
    }),
  );

  // Filter inputs (event delegation covers the cloned mobile panel)
  on(document, "change", (e) => {
    const el = e.target;
    if (el.matches('input[type="checkbox"][name], input[type="radio"][name]')) {
      const key = el.name;
      const current = nextParams();
      let vals = asArray(current[key]);
      if (el.type === "radio") vals = [el.value];
      else if (el.checked) {
        if (!vals.includes(el.value)) vals.push(el.value);
      } else vals = vals.filter((x) => x !== el.value);
      const next = { ...current, page: "" };
      if (vals.length) next[key] = vals.join(",");
      else delete next[key];
      go(next);
      return;
    }
    if (el.matches("[data-amt]")) {
      const current = nextParams();
      const v = el.value;
      if (v) current[el.dataset.amt] = v;
      else delete current[el.dataset.amt];
      delete current.page;
      go(current);
    }
  });

  // Group search + show more + clear group + global filter search
  document.addEventListener("input", (e) => {
    if (e.target.matches("[data-group-search]")) {
      const q = e.target.value.trim().toLowerCase();
      e.target.closest(".filter-group")?.querySelectorAll("[data-opt]").forEach((opt) => {
        opt.hidden = !!q && !(opt.dataset.text || "").includes(q);
      });
    } else if (e.target.id === "filter-search-global") {
      const q = e.target.value.trim().toLowerCase();
      document.querySelectorAll(".filter-group").forEach((g) => {
        g.hidden = !!q && !(g.textContent || "").toLowerCase().includes(q);
      });
    }
  });
  document.addEventListener("click", (e) => {
    const clearGroup = e.target.closest("[data-clear-group]");
    if (clearGroup) {
      const next = { ...nextParams() };
      delete next[clearGroup.dataset.clearGroup];
      delete next.page;
      go(next);
      return;
    }
    if (e.target.closest("[data-more-group]")) {
      const g = e.target.closest(".filter-group");
      g?.querySelectorAll(".opt[hidden]").forEach((o) => { o.hidden = false; });
      e.target.remove();
      return;
    }
    if (e.target.closest("[data-clear-all]")) {
      setNextRender({ keepScroll: true });
      navigate("search", { collection: "all" }, { replace: true });
      return;
    }
    const chip = e.target.closest("[data-remove-filter]");
    if (chip) {
      const next = { ...nextParams() };
      const key = chip.dataset.removeFilter;
      if (key === "amountAll") {
        delete next.amountMin; delete next.amountMax; delete next.amountCurrency;
      } else if (key === "deadlineAll") {
        delete next.dueWithin; delete next.dueFrom; delete next.dueTo;
      } else if (key === "q") {
        delete next.q;
      } else {
        const vals = asArray(next[key]).filter((x) => x !== chip.dataset.value);
        if (vals.length) next[key] = vals.join(",");
        else delete next[key];
      }
      delete next.page;
      go(next);
      return;
    }
    if (e.target.closest("[data-apply-filters]")) {
      closeDrawer();
      return;
    }
    const nearBtn = e.target.closest("[data-near-term]");
    if (nearBtn) {
      const next = { ...nextParams(), q: nearBtn.dataset.nearTerm, expand: "1", page: "" };
      go(next);
      return;
    }
    if (e.target.closest("[data-expand]")) {
      const next = { ...nextParams(), expand: "1", page: "" };
      go(next);
      return;
    }
    const recent = e.target.closest("[data-recent]");
    if (recent) {
      const next = { ...nextParams(), q: recent.dataset.recent, page: "" };
      go(next);
      return;
    }
    if (e.target.closest("[data-export]")) {
      const next = nextParams();
      const res = searchOpportunities(next, searchContext());
      exportRecords(res.items);
      return;
    }
    if (e.target.closest("[data-share-results]")) {
      const url = absLink("search", serializeFilters(nextParams()));
      openShareModal({ title: t("search.title"), url, text: t("search.resultsFor") + " " + (nextParams().q || "") });
      return;
    }
    if (e.target.closest("[data-action='save-search']")) {
      openSaveDialog(nextParams());
      return;
    }
    const pageBtn = e.target.closest("[data-action='goto-page']");
    if (pageBtn && !pageBtn.disabled) {
      const next = { ...nextParams(), page: pageBtn.dataset.page };
      setNextRender({ keepScroll: false });
      navigate("search", serializeFilters(next));
    }
  });
}

function openSaveDialog(query) {
  const body = `<div class="stack">
    <label class="field"><span>${esc(t("search.saveName"))}</span><input class="input" id="save-search-name" maxlength="80" value="${esc(query.q || t("search.title"))}" required></label>
    <label class="field"><span>${esc(t("search.saveDesc"))}</span><textarea class="textarea" id="save-search-desc" rows="2" maxlength="300"></textarea></label>
    <label class="check"><input type="checkbox" id="save-search-alert" checked><span>${esc(t("search.saveAlert"))}</span></label>
    <p class="small muted">${esc(t("search.loginRequired"))}</p>
    <div class="form-actions"><button type="button" class="btn btn-ghost" data-action="close-modal">${esc(t("common.cancel"))}</button><button type="button" class="btn btn-primary" id="save-search-submit">${esc(t("common.save"))}</button></div>
  </div>`;
  openModal({ title: t("search.saveTitle"), body });
  document.getElementById("save-search-submit")?.addEventListener("click", () => {
    const name = (document.getElementById("save-search-name")?.value || "").trim();
    if (!name) {
      toast(B("نام جستجو الزامی است", "A search name is required"));
      return;
    }
    try {
      const saved = createSavedSearch({
        name,
        description: document.getElementById("save-search-desc")?.value || "",
        query: { ...query },
        alert: { enabled: !!document.getElementById("save-search-alert")?.checked, events: ["new", "deadline", "extension"], cadence: "daily", channels: ["inapp"], language: getLang() },
        lang: getLang(),
      });
      closeModal();
      toast(t("common.saved"));
      if (saved?.alert?.enabled) runSavedSearch(saved.id, { lang: getLang() });
    } catch (err) {
      toast(B("امکان ذخیرهٔ جستجو وجود ندارد", "Could not save this search"));
    }
  });
}

export function title() {
  return t("search.title");
}

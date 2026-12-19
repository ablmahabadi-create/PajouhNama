// Home page: hero search, 10 goals, shelves, disciplines, countries, steps, stats.
import { t, getLang, bi, labelOf, num } from "../core/i18n.js";
import { esc, icon } from "../core/dom.js";
import { href, navigate } from "../core/router.js";
import { searchOpportunities, suggestTerms } from "../services/search.js";
import { computeStats, datasetStats } from "../services/data.js";
import { listSaved } from "../services/personal.js";
import { getState } from "../core/store.js";
import { GOALS, OPPORTUNITY_TYPES } from "../data/catalogs.js";
import { countries, countryLabel } from "../data/countries.js";
import { topDisciplines } from "../data/disciplines.js";
import { oppCard, emptyState, num as fnum } from "../ui/components.js";

function shelf(title, iconName, items, query, key) {
  if (!items.length) return "";
  const L = getLang();
  return `<section class="section-sm" data-shelf="${key}">
    <div class="section-head">
      <h2>${icon(iconName, 21)} ${esc(title)}</h2>
      <a class="btn btn-ghost btn-sm" href="${href("search", query)}">${esc(t("common.seeAll"))} ${icon(L === "fa" ? "arrow-left" : "arrow-right", 15)}</a>
    </div>
    <div class="card-grid">${items.map((r) => oppCard(r)).join("")}</div>
  </section>`;
}

export function render(route) {
  const L = getLang();
  const goal = GOALS.find((g) => g.id === route.query.goal);
  const goalFilter = goal ? goal.filter : null;
  const activeGoal = goalFilter && Object.keys(goalFilter).length ? goal : null;
  const stats = computeStats();
  const ctx = { lang: L, personal: getState().personal };
  const search = (p) => searchOpportunities(p, ctx).items;

  const latest = search({ collection: "open", sort: "newest", ...(goalFilter || {}) }).slice(0, 4);
  const deadline = search({ collection: "open", sort: "deadline", dueWithin: 90, ...(goalFilter || {}) }).slice(0, 4);
  const needItems = goalFilter ? [] : search({ collection: "needs", sort: "newest" }).slice(0, 4);
  const iran = search({ collection: "open", sponsorCountries: ["ir"], sort: "newest" }).slice(0, 4);
  const intl = goalFilter ? [] : search({ collection: "open", sort: "newest" }).filter((r) => r.country !== "ir").slice(0, 4);
  const positions = search({ collection: "open", types: ["postdoc", "fellowship", "research_travel"], sort: "deadline" }).slice(0, 4);
  const thesis = search({ collection: "open", types: ["master_thesis", "phd_thesis", "phd_position"], sort: "deadline" }).slice(0, 4);
  const archive = goalFilter ? [] : search({ collection: "archive", sort: "newest" }).slice(0, 4);
  const savedList = listSaved({ sort: "savedAt" }).slice(0, 4);
  const savedShelf = savedList.length
    ? `<section class="section-sm" data-shelf="saved"><div class="section-head"><h2>${icon("bookmark", 21)} ${esc(t("home.savedShelfTitle"))}</h2><a class="btn btn-ghost btn-sm" href="${href("saved")}">${esc(t("common.seeAll"))} ${icon(L === "fa" ? "arrow-left" : "arrow-right", 15)}</a></div><div class="card-grid">${savedList.map((x) => oppCard(x.record)).join("")}</div></section>`
    : "";

  const goalsHtml = GOALS.map(
    (g) => `<a class="goal-card" href="${href("search", { ...g.filter, goal: g.id })}" data-goal="${esc(g.id)}">
      <i>${icon(g.icon, 21)}</i>
      <b>${esc(L === "fa" ? g.fa : g.en)}</b>
      <small>${esc(L === "fa" ? g.descFa : g.descEn)}</small>
    </a>`,
  ).join("");

  const discHtml = topDisciplines
    .slice(0, 8)
    .map((d) => `<a class="discipline-card" href="${href(`discipline/${d.id}`)}"><i>${icon(d.icon || "graduation-cap", 21)}</i><span><b>${esc(L === "fa" ? d.fa : d.en)}</b><small>${esc(bi(d.desc, L))}</small></span></a>`)
    .join("");

  const countryHtml = countries
    .slice(0, 12)
    .map((c) => {
      const n = searchOpportunities({ sponsorCountries: [c.code], collection: "all" }, ctx).total;
      return `<a class="country-card" href="${href(`country/${c.code}`)}"><span class="flag-code">${esc(c.code.toUpperCase())}</span><span>${esc(countryLabel(c.code, L))}</span><small>${esc(t("search.resultCount", { n }))}</small></a>`;
    })
    .join("");

  const nearCount = goalFilter ? "" : "";

  return `
  <section class="hero">
    <div class="container hero-inner">
      <div class="hero-copy">
        <div class="hero-eyebrow"><i></i> ${esc(t("home.eyebrow"))}</div>
        <h1>${esc(t("home.h1a"))} <em>${esc(t("home.h1b"))}</em></h1>
        <p>${esc(t("home.subtitle"))}</p>
        <form class="search-box" id="hero-search" role="search" autocomplete="off">
          <span class="search-icon">${icon("search", 21)}</span>
          <label class="visually-hidden" for="hero-q">${esc(t("header.searchLabel"))}</label>
          <input type="search" id="hero-q" name="q" placeholder="${esc(t("home.searchPlaceholder"))}" maxlength="250" aria-label="${esc(t("header.searchLabel"))}" role="combobox" aria-expanded="false" aria-controls="hero-suggest" aria-autocomplete="list" aria-describedby="hero-search-hint">
          <label class="visually-hidden" for="hero-scope">${esc(t("home.searchIn"))}</label>
          <select id="hero-scope" name="scopeField" aria-label="${esc(t("home.searchIn"))}">
            <option value="all">${esc(t("home.scopeAll"))}</option>
            <option value="title">${esc(t("home.scopeTitle"))}</option>
            <option value="keywords">${esc(t("home.scopeKeywords"))}</option>
            <option value="content">${esc(t("home.scopeContent"))}</option>
            <option value="id">${esc(t("home.scopeId"))}</option>
          </select>
          <button type="submit" class="btn btn-primary">${icon("search", 18)} ${esc(t("common.search"))}</button>
          <div class="suggest-panel" id="hero-suggest" role="listbox" aria-label="${esc(t("search.suggestions"))}" hidden></div>
        </form>
        <span id="hero-search-hint" class="visually-hidden">${esc(t("search.suggestHint"))}</span>
        <div class="hero-search-extra">
          <span>${esc(t("search.recentSearches"))}:</span>
          <button type="button" class="chip" data-hot="هوش مصنوعی">${L === "fa" ? "هوش مصنوعی" : "Artificial intelligence"}</button>
          <button type="button" class="chip" data-hot="پسادکتری">${L === "fa" ? "پسادکتری" : "Postdoc"}</button>
          <button type="button" class="chip" data-hot="یادگیری دیجیتال">${L === "fa" ? "یادگیری دیجیتال" : "Digital learning"}</button>
          <button type="button" class="chip" data-hot="energy">${L === "fa" ? "انرژی" : "Energy"}</button>
          <button type="button" class="chip" data-hot="تربیت دینی">${L === "fa" ? "تربیت دینی" : "Religious education"}</button>
        </div>
      </div>
      <div class="hero-art" aria-hidden="true">
        <div class="hero-orbit"></div>
        <img src="assets/earth.webp" alt="${esc(t("home.heroImageAlt"))}" width="570" height="430" loading="eager">
      </div>
    </div>
  </section>

  <section class="section-sm">
    <div class="container">
      <div class="trust-band">
        ${icon("shield-check", 24)}
        <div>
          <b>${esc(t("home.trustTitle"))}</b>
          <p>${esc(t("home.trustText"))} <a href="${href("methodology")}">${esc(t("home.trustCta"))}</a></p>
        </div>
      </div>
    </div>
  </section>

  <section class="section-sm" id="goals">
    <div class="container">
      ${activeGoal ? `<div class="active-goal">${icon("compass", 15)} ${esc(t("home.activeGoal"))} ${esc(L === "fa" ? activeGoal.fa : activeGoal.en)} <a href="${href("")}" aria-label="${esc(t("search.resetFilters"))}" style="display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%">${icon("x", 14)}</a></div>` : ""}
      <div class="section-head">
        <div>
          <h2>${icon("compass", 21)} ${esc(t("home.goalsTitle"))}</h2>
          <p class="sub">${esc(t("home.goalsSub"))}</p>
        </div>
      </div>
      <div class="goal-grid">${goalsHtml}</div>
    </div>
  </section>

  <div class="container">
    ${savedShelf}
    ${shelf(t("home.latestTitle"), "sparkles", latest, { collection: "open", sort: "newest" }, "latest")}
    ${shelf(t("home.deadlineTitle"), "clock", deadline, { collection: "open", sort: "deadline", dueWithin: 90 }, "deadline")}
    ${shelf(t("home.needsTitle"), "lightbulb", needItems, { collection: "needs" }, "needs")}
    ${shelf(t("home.iranTitle"), "map-pin", iran, { collection: "open", sponsorCountries: "ir" }, "iran")}
    ${shelf(t("home.postdocTitle"), "rocket", positions, { collection: "open", types: "postdoc,fellowship,research_travel" }, "positions")}
    ${shelf(t("home.thesisTitle"), "graduation-cap", thesis, { collection: "open", types: "master_thesis,phd_thesis,phd_position" }, "thesis")}
    ${shelf(t("home.internationalTitle"), "globe", intl, { collection: "open" }, "international")}
    ${shelf(t("home.archiveTitle"), "folder-open", archive, { collection: "archive" }, "archive")}
  </div>

  <section class="section-sm" id="disciplines">
    <div class="container">
      <div class="section-head">
        <h2>${icon("graduation-cap", 21)} ${esc(t("home.disciplinesTitle"))}</h2>
        <a class="btn btn-ghost btn-sm" href="${href("disciplines")}">${esc(t("common.seeAll"))} ${icon(L === "fa" ? "arrow-left" : "arrow-right", 15)}</a>
      </div>
      <div class="discipline-grid">${discHtml}</div>
    </div>
  </section>

  <section class="section-sm" id="countries">
    <div class="container">
      <div class="section-head">
        <h2>${icon("globe", 21)} ${esc(t("home.countriesTitle"))}</h2>
        <a class="btn btn-ghost btn-sm" href="${href("countries")}">${esc(t("common.seeAll"))} ${icon(L === "fa" ? "arrow-left" : "arrow-right", 15)}</a>
      </div>
      <div class="country-grid">${countryHtml}</div>
    </div>
  </section>

  <section class="section" id="how">
    <div class="container">
      <div class="section-head"><h2>${icon("circle-help", 21)} ${esc(t("home.stepsTitle"))}</h2></div>
      <div class="steps-grid">
        <div class="step-card"><h3>${esc(t("home.step1t"))}</h3><p>${esc(t("home.step1d"))}</p></div>
        <div class="step-card"><h3>${esc(t("home.step2t"))}</h3><p>${esc(t("home.step2d"))}</p></div>
        <div class="step-card"><h3>${esc(t("home.step3t"))}</h3><p>${esc(t("home.step3d"))}</p></div>
        <div class="step-card"><h3>${esc(t("home.step4t"))}</h3><p>${esc(t("home.step4d"))}</p></div>
      </div>
    </div>
  </section>

  <section class="section-sm" id="stats">
    <div class="container">
      <div class="section-head"><h2>${icon("chart-bar", 21)} ${esc(t("home.statsTitle"))}</h2></div>
      <div class="stats-strip">
        <div class="stat-card"><b>${fnum(stats.total)}</b><small>${esc(t("home.statRecords"))}</small></div>
        <div class="stat-card"><b>${fnum(stats.open)}</b><small>${esc(t("home.statOpen"))}</small></div>
        <div class="stat-card"><b>${fnum(stats.needs)}</b><small>${esc(t("home.statNeeds"))}</small></div>
        <div class="stat-card"><b>${fnum(stats.countries)}</b><small>${esc(t("home.statCountries"))}</small></div>
        <div class="stat-card"><b>${fnum(stats.organizations)}</b><small>${esc(t("home.statOrgs"))}</small></div>
      </div>
    </div>
  </section>

  <section class="section-sm">
    <div class="container">
      <div class="cta-band">
        <div>
          <h2>${esc(t("home.ctaTitle"))}</h2>
          <p>${esc(t("home.ctaText"))}</p>
        </div>
        <a class="btn" href="${href("submit")}">${icon("circle-plus", 17)} ${esc(t("home.ctaBtn"))}</a>
      </div>
    </div>
  </section>`;
}

export function bind() {
  const form = document.getElementById("hero-search");
  const input = document.getElementById("hero-q");
  const scope = document.getElementById("hero-scope");
  const panel = document.getElementById("hero-suggest");
  let items = [];
  let active = -1;

  const closePanel = () => {
    if (!panel) return;
    panel.hidden = true;
    panel.innerHTML = "";
    items = [];
    active = -1;
    if (input) {
      input.setAttribute("aria-expanded", "false");
      input.removeAttribute("aria-activedescendant");
    }
  };
  const paint = () => {
    if (!panel) return;
    if (!items.length) {
      closePanel();
      return;
    }
    panel.innerHTML = `<div class="suggest-head"><span>${esc(t("search.suggestions"))}</span><small>${esc(t("search.suggestHint"))}</small></div>` + items.map((s, i) => `<button type="button" role="option" id="hero-sug-${i}" data-sug="${esc(s)}" class="${i === active ? "is-active" : ""}" aria-selected="${i === active}">${icon("search", 15)} ${esc(s)}</button>`).join("");
    panel.hidden = false;
    input.setAttribute("aria-expanded", "true");
    if (active >= 0) input.setAttribute("aria-activedescendant", `hero-sug-${active}`);
  };
  if (input) {
    input.addEventListener("input", () => {
      items = suggestTerms(input.value, 7);
      active = -1;
      paint();
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" && items.length) {
        e.preventDefault();
        active = (active + 1) % items.length;
        paint();
      } else if (e.key === "ArrowUp" && items.length) {
        e.preventDefault();
        active = (active - 1 + items.length) % items.length;
        paint();
      } else if (e.key === "Enter" && active >= 0 && items[active]) {
        e.preventDefault();
        input.value = items[active];
        closePanel();
        submit();
      } else if (e.key === "Escape") {
        closePanel();
      }
    });
    input.addEventListener("blur", () => setTimeout(closePanel, 150));
  }
  if (panel) {
    panel.addEventListener("mousedown", (e) => {
      const b = e.target.closest("[data-sug]");
      if (b) {
        e.preventDefault();
        if (input) input.value = b.dataset.sug;
        closePanel();
        submit();
      }
    });
  }
  function submit() {
    const q = (input?.value || "").trim();
    const qf = scope?.value || "all";
    navigate("search", { q, scopeField: qf === "all" ? "" : qf, collection: "all" });
  }
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      closePanel();
      submit();
    });
  }
  document.querySelectorAll("[data-hot]").forEach((b) =>
    b.addEventListener("click", () => {
      navigate("search", { q: b.dataset.hot, collection: "all" });
    }),
  );
}

export function title() {
  return "";
}

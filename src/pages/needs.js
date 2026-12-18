// Research Needs page (§21–22). Lists research needs (separate from open opportunities).
import { t, getLang, bi, num } from "../core/i18n.js";
import { esc, icon } from "../core/dom.js";
import { href } from "../core/router.js";
import { searchOpportunities } from "../services/search.js";
import { getState } from "../core/store.js";
import { isSaved } from "../services/personal.js";
import { oppCard } from "../ui/components.js";

export function render(route) {
  const L = getLang();
  const ctx = { lang: L, personal: getState().personal };
  const result = searchOpportunities({ collection: "needs", sort: "newest" }, ctx);
  const items = result.items;
  return `
  <section class="needs-page">
    <div class="container">
      <h1>${icon("lightbulb", 24)} ${esc(t("needs.title"))}</h1>
      <p class="muted">${esc(t("needs.sub"))}</p>
      <div class="result-count">${esc(t("needs.resultCount", { n: result.total }))}</p>
      <div class="card-grid">${items.length ? items.map((r) => oppCard(r, { view: "grid" })).join("") : `<div class="empty-state">${icon("lightbulb", 44)}<h2>${esc(t("needs.noResults"))}</h2><p>${esc(t("needs.noResultsText"))}</p></div>`}</div>
    </div>
  </section>`;
}

export function title() {
  return t("needs.title");
}
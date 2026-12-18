// Saved opportunities page (§29).
import { t, getLang, bi, num } from "../core/i18n.js";
import { esc, icon } from "../core/dom.js";
import { href } from "../core/router.js";
import { getState } from "../core/store.js";
import { listSaved, removeSavedOpportunity } from "../services/personal.js";
import { oppCard } from "../ui/components.js";

export function render(route) {
  const L = getLang();
  const items = listSaved({ sort: "savedAt" });
  return `
  <section class="saved-page">
    <div class="container">
      <h1>${icon("bookmark", 24)} ${esc(t("saved.title"))}</h1>
      <p class="muted">${esc(t("saved.sub"))}</p>
      <div class="result-count">${esc(t("saved.count", { n: items.length }))}</p>
      <div class="card-grid">
        ${items.length ? items.map((x) => {
          const r = x.record;
          return oppCard(r, { view: "grid" }) + `<button type="button" class="btn btn-ghost btn-sm unsave-btn" data-remove-saved="${esc(r.id)}" title="${esc(t("saved.remove"))}">${icon("x", 16)}</button>`;
        }).join("") : `<div class="empty-state">${icon("bookmark", 44)}<h2>${esc(t("saved.noSaved"))}</h2><p>${esc(t("saved.noSavedText"))}</p><a class="btn btn-primary" href="${href("search")}">${esc(t("common.browseNow"))}</a></div>`}
      </div>
    </div>
  </section>`;
}

export function bind(route) {
  document.querySelectorAll('[data-remove-saved]').forEach((b) => {
    b.addEventListener("click", () => {
      const id = b.dataset.removeSaved;
      removeSavedOpportunity(id);
      b.closest(".opp-card")?.remove();
      toast(t("saved.removed"));
    });
  });
}

export function title() {
  return t("saved.title");
}
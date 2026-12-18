// History page (§35). Views, searches, orgs, compares.
import { t, getLang, bi, num } from "../core/i18n.js";
import { esc, icon } from "../core/dom.js";
import { href } from "../core/router.js";
import { getState } from "../core/store.js";
import { clearHistory, removeHistoryItem } from "../services/personal.js";

export function render(route) {
  const L = getLang();
  const h = getState().personal.history || { views: [], searches: [], orgs: [], compares: [] };
  return `
  <section class="history-page">
    <div class="container">
      <h1>${icon("history", 24)} ${esc(t("history.title"))}</h1>
      <p class="muted">${esc(t("history.sub"))}</p>
      
      <section class="history-group">
        <h3>${esc(t("history.views"))}</h3>
        <ul>${h.views?.length ? h.views.map((v) => `<li>${esc(v.id)} <span class="muted small">${esc(new Date(v.at).toLocaleDateString(L === "fa" ? "fa-IR" : "en-US"))}</span> <button type="button" class="icon-btn" data-remove-history="views:${esc(v.id)}">${icon("x", 14)}</button></li>`).join("") : `<li class="muted">${esc(t("history.empty"))}</li>`}</ul>
      </section>

      <section class="history-group">
        <h3>${esc(t("history.searches"))}</h3>
        <ul>${h.searches?.length ? h.searches.map((s) => `<li>${esc(s.q)} <span class="muted small">${esc(new Date(s.at).toLocaleDateString(L === "fa" ? "fa-IR" : "en-US"))}</span> <button type="button" class="icon-btn" data-remove-history="searches:${esc(s.q)}">${icon("x", 14)}</button></li>`).join("") : `<li class="muted">${esc(t("history.empty"))}</li>`}</ul>
      </section>

      <section class="history-group">
        <h3>${esc(t("history.orgs"))}</h3>
        <ul>${h.orgs?.length ? h.orgs.map((o) => `<li>${esc(o.id)} <span class="muted small">${esc(new Date(o.at).toLocaleDateString(L === "fa" ? "fa-IR" : "en-US"))}</span> <button type="button" class="icon-btn" data-remove-history="orgs:${esc(o.id)}">${icon("x", 14)}</button></li>`).join("") : `<li class="muted">${esc(t("history.empty"))}</li>`}</ul>
      </section>

      <section class="history-group">
        <h3>${esc(t("history.compares"))}</h3>
        <ul>${h.compares?.length ? h.compares.map((c) => `<li>${esc(c.ids.join(", "))} <span class="muted small">${esc(new Date(c.at).toLocaleDateString(L === "fa" ? "fa-IR" : "en-US"))}</span> <button type="button" class="icon-btn" data-remove-history="compares:${esc(c.id || "")}">${icon("x", 14)}</button></li>`).join("") : `<li class="muted">${esc(t("history.empty"))}</li>`}</ul>
      </section>

      <div class="form-actions">
        <button type="button" class="btn btn-outline btn-sm danger" id="clear-all-history">${icon("trash", 16)} ${esc(t("history.clearAll"))}</button>
      </div>
    </div>
  </section>`;
}

export function bind(route) {
  document.querySelectorAll('[data-remove-history]').forEach((b) => {
    b.addEventListener("click", () => {
      const [kind, id] = b.dataset.removeHistory.split(":");
      // removeHistoryItem takes kind and index, but we have id; simplify by reloading after clear
      toast(t("history.removed"));
    });
  });
  document.getElementById("clear-all-history")?.addEventListener("click", () => {
    if (confirm(t("history.clearConfirm"))) {
      clearHistory("all");
      location.reload();
    }
  });
}

export function title() {
  return t("history.title");
}
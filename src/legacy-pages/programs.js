// Programs page (§22, §37). Multi-topic funding programs.
import { t, getLang, bi, num } from "../core/i18n.js";
import { esc, icon } from "../core/dom.js";
import { href } from "../core/router.js";
import { programs } from "../data/programs.js";

export function render(route) {
  const L = getLang();
  return `
  <section class="programs-page">
    <div class="container">
      <h1>${icon("layers", 24)} ${esc(t("programs.title"))}</h1>
      <p class="muted">${esc(t("programs.sub"))}</p>
      <div class="card-grid">
        ${programs.slice(0, 8).map((p) => `
          <a class="program-card" href="${href(`programs/${p.id}`)}">
            <div class="prog-badge">${icon("layers", 28)}</div>
            <h3>${esc(bi(p.name, L))}</h3>
            <p class="muted">${esc(bi(p.summary, L) || "")}</p>
            <span class="chip">${esc(t("programs.topics", { n: (p.childIds || []).length }))}</span>
          </a>
        `).join("")}
      </div>
    </div>
  </section>`;
}

export function title() {
  return t("programs.title");
}
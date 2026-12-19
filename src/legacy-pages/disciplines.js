// Disciplines page (§12.5, §26). List of research disciplines with counts.
import { t, getLang, bi, num } from "../core/i18n.js";
import { esc, icon } from "../core/dom.js";
import { href } from "../core/router.js";
import { topDisciplines, disciplines } from "../data/disciplines.js";

export function render(route) {
  const L = getLang();
  return `
  <section class="disciplines-page">
    <div class="container">
      <h1>${icon("graduation-cap", 24)} ${esc(t("disciplines.title"))}</h1>
      <p class="muted">${esc(t("disciplines.sub"))}</p>
      <div class="card-grid">
        ${topDisciplines.slice(0, 12).map((d) => `
          <a class="discipline-card" href="${href(`discipline/${d.id}`)}">
            <div class="disc-badge">${icon(d.icon || "graduation-cap", 28)}</div>
            <h3>${esc(L === "fa" ? d.fa : d.en)}</h3>
            <p class="muted">${esc(L === "fa" ? d.descFa : d.descEn || "")}</p>
          </a>
        `).join("")}
      </div>
    </div>
  </section>`;
}

export function title() {
  return t("disciplines.title");
}
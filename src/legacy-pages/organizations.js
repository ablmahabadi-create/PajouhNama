// Organizations page (§25). List of organizations with opportunity counts.
import { t, getLang, bi, num } from "../core/i18n.js";
import { esc, icon } from "../core/dom.js";
import { href } from "../core/router.js";
import { organizationService, organizationStats } from "../services/data.js";
import { getState } from "../core/store.js";

export function render(route) {
  const L = getLang();
  return `
  <section class="organizations-page">
    <div class="container">
      <h1>${icon("building-2", 24)} ${esc(t("organizations.title"))}</h1>
      <p class="muted">${esc(t("organizations.sub"))}</p>
      <div class="card-grid">
        ${[...Array(6)].map((_, i) => `
          <a class="org-card" href="${href("organization", { id: `org-${i+1}` })}">
            <div class="org-badge">${icon("building-2", 28)}</div>
            <h3>${esc(t("organizations.sampleOrg", { n: i + 1 }))}</h3>
            <p class="muted">${esc(t("organizations.sampleCountry"))}</p>
            <span class="chip">${esc(t("organizations.active"))}</span>
          </a>
        `).join("")}
      </div>
    </div>
  </section>`;
}

export function title() {
  return t("organizations.title");
}
// Countries page (§26). List of countries with opportunity/hosting stats.
import { t, getLang, bi, num } from "../core/i18n.js";
import { esc, icon } from "../core/dom.js";
import { href } from "../core/router.js";
import { countries, countryByCode } from "../data/countries.js";
import { countryService } from "../services/data.js";
import { getState } from "../core/store.js";

export function render(route) {
  const L = getLang();
  return `
  <section class="countries-page">
    <div class="container">
      <h1>${icon("globe", 24)} ${esc(t("countries.title"))}</h1>
      <p class="muted">${esc(t("countries.sub"))}</p>
      <div class="card-grid">
        ${countries.slice(0, 12).map((c) => `
          <a class="country-card" href="${href(`country/${c.code}`)}">
            <span class="flag-code">${esc(c.code.toUpperCase())}</span>
            <h3>${esc(countryLabel(c.code, L))}</h3>
            <span class="chip">${esc(t("countries.opportunities", { n: 0 }))}</span>
          </a>
        `).join("")}
      </div>
    </div>
  </section>`;
}

export function title() {
  return t("countries.title");
}
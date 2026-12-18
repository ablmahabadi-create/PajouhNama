// Compare page (§27). Up to 3 items, diff-only toggle, mobile-friendly.
import { t, getLang, bi, num, labelOf } from "../core/i18n.js";
import { esc, icon } from "../core/dom.js";
import { href, navigate } from "../core/router.js";
import { getState } from "../core/store.js";
import { listCompare, toggleCompare, clearCompare } from "../services/personal.js";
import { opportunityById } from "../data/opportunities.js";
import { countryLabel } from "../data/countries.js";
import { OPPORTUNITY_TYPES, SUPPORT_TYPES, ACCEPTANCE_STATUS, VALIDITY_STATUS } from "../data/catalogs.js";
import { fundingSummary } from "../core/money.js";
import { fmtShort } from "../core/date.js";

function cellValue(r, key) {
  const L = getLang();
  switch (key) {
    case "title": return bi(r.title || r.fa || r.en, L);
    case "org": return r.sponsor ? (L === "fa" ? r.sponsor.fa : r.sponsor.en) : countryLabel(r.country, L);
    case "country": return countryLabel(r.country, L);
    case "type": return labelOf(OPPORTUNITY_TYPES[r.opportunityType]) || r.opportunityType;
    case "status": return r.acceptanceStatus ? t("status." + r.acceptanceStatus) : t("common.notSpecified");
    case "validity": return r.dataValidity ? t("validity." + r.dataValidity) : t("common.notSpecified");
    case "funding": return fundingSummary(r, L).text || t("card.fundingUnknown");
    case "deadline": return r.deadlineDate ? fmtShort(r.deadlineDate) : t("common.unknownDeadline");
    case "days": {
      const d = r.deadlineDate ? (() => { const { daysUntil } = require("../core/date.js"); return daysUntil(r.deadlineDate); })() : null;
      return d != null ? String(d) : "—";
    }
    case "currency": return r.currency || t("common.notSpecified");
    default: return "";
  }
}

export function render(route) {
  const L = getLang();
  const ids = (getState().personal.compare || []).slice(0, 3);
  const records = ids.map((id) => opportunityById[String(id)]).filter(Boolean);
  const diffOnly = route.query.diff === "1";

  const fields = [
    { key: "title", label: t("compare.fieldTitle") },
    { key: "org", label: t("compare.fieldOrg") },
    { key: "country", label: t("compare.fieldCountry") },
    { key: "type", label: t("compare.fieldType") },
    { key: "status", label: t("compare.fieldStatus") },
    { key: "validity", label: t("compare.fieldValidity") },
    { key: "funding", label: t("compare.fieldFunding") },
    { key: "currency", label: t("compare.fieldCurrency") },
    { key: "deadline", label: t("compare.fieldDeadline") },
    { key: "days", label: t("compare.fieldDaysLeft") },
  ];

  const rows = fields.filter((f) => {
    if (!diffOnly) return true;
    const vals = records.map((r) => cellValue(r, f.key));
    return new Set(vals).size > 1;
  }).map((f) => {
    return `<tr><th>${esc(f.label)}</th>${records.map((r) => `<td>${esc(cellValue(r, f.key))}</td>`).join("")}</tr>`;
  }).join("");

  const anyDiff = diffOnly ? rows.length > 0 : true;

  return `
  <section class="compare-page">
    <div class="container">
      <h1>${icon("git-compare-arrows", 24)} ${esc(t("compare.title"))}</h1>
      <p class="muted">${esc(t("compare.sub"))}</p>

      <div class="compare-toolbar">
        <span class="count">${records.length} / ${esc(t("compare.max", { n: 3 }))}</span>
        <button type="button" class="btn btn-outline btn-sm" data-action="toggle-diff">${icon("sliders-horizontal", 16)} ${esc(diffOnly ? t("compare.showAll") : t("compare.diffOnly"))}</button>
        <button type="button" class="btn btn-ghost btn-sm" data-action="clear-compare">${esc(t("compare.clearAll"))}</button>
        <a class="btn btn-primary" href="${href("search")}">${icon("search", 16)} ${esc(t("common.browseMore"))}</a>
      </div>

      ${records.length < 2 ? `
        <div class="empty-state">${icon("git-compare-arrows", 44)}<h2>${esc(t("compare.needTwo"))}</h2><p>${esc(t("compare.needTwoText"))}</p><a class="btn btn-primary" href="${href("search")}">${esc(t("common.browseNow"))}</a></div>
      ` : `
        <div class="compare-table-wrap">
          <table class="compare-table">
            <thead><tr><th>${esc(t("compare.field"))}</th>${records.map((r) => `<th><a href="${href(`opportunity/${r.id}/${r.slug || ""}`)}">${esc(bi(r.fa || r.title, L))}</a> <button type="button" class="icon-btn remove-item" data-remove="${esc(r.id)}" aria-label="${esc(t("compare.remove", { title: bi(r.fa || r.title, L) }))}">${icon("x", 14)}</button></th>`).join("")}</tr></thead>
            <tbody>${rows}</tbody>
          </table>
          ${!anyDiff && diffOnly ? `<p class="notice notice-info">${icon("info", 16)} ${esc(t("compare.noDifferences"))}</p>` : ""}
        </div>
      `}
    </div>
  </section>`;
}

export function bind(route) {
  document.querySelectorAll('[data-action="toggle-diff"]').forEach((b) => {
    b.addEventListener("click", () => {
      const next = route.query.diff === "1" ? {} : { diff: "1" };
      navigate("compare", next, { replace: true });
    });
  });
  document.querySelectorAll('[data-action="clear-compare"]').forEach((b) => {
    b.addEventListener("click", () => {
      clearCompare();
      navigate("compare", {}, { replace: true });
    });
  });
  document.querySelectorAll('.remove-item').forEach((b) => {
    b.addEventListener("click", () => {
      toggleCompare(b.dataset.remove);
      navigate("compare", {}, { replace: true });
    });
  });
}

export function title() {
  return t("compare.title");
}
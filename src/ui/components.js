// Shared UI building blocks used by pages.
import { t, getLang, bi, labelOf, num } from "../core/i18n.js";
import { esc, icon, flagImg, openModal, toast, copyText, safeHref, download } from "../core/dom.js";
import { href } from "../core/router.js";
import { formatDate, formatShortDate, daysUntil } from "../core/date.js";
import { fundingSummary, formatMoneyValue } from "../core/money.js";
import { getState } from "../core/store.js";
import { isSaved, isCompared } from "../services/personal.js";
import { countryLabel } from "../data/countries.js";
import { OPPORTUNITY_TYPES, PERSONAL_STATUS } from "../data/catalogs.js";
import { organizationById } from "../data/organizations.js";
import { buildHash } from "../core/router.js";

export function prefs() {
  return getState().prefs;
}
export function calPref() {
  return getState().prefs.calendar || "jalali";
}
export function fmtDate(iso) {
  if (!iso) return t("common.notSpecified");
  return formatDate(iso, getLang(), calPref());
}
export function fmtShort(iso) {
  if (!iso) return t("common.notSpecified");
  return formatShortDate(iso, getLang(), calPref());
}
export function link(path, query) {
  return href(path, query);
}
export function absLink(path, query) {
  try {
    return location.href.split("#")[0] + buildHash(getLang(), path, query);
  } catch {
    return href(path, query);
  }
}
export function lang() {
  return getLang();
}

export function daysLabel(r) {
  if (r.recordType === "need") return "";
  if (r.isCancelled) return t("status.cancelled");
  if (r.isSuspended) return t("status.suspended");
  if (r.rollingAcceptance) return t("common.rolling");
  if (r.daysLeft == null) return t("common.unknownDeadline");
  if (r.daysLeft < 0) return t("common.passed");
  if (r.daysLeft === 0) return t("common.today");
  if (r.daysLeft === 1) return t("common.daysLeftOne");
  return t("common.daysLeft", { n: r.daysLeft });
}

export function statusClass(status) {
  switch (status) {
    case "open": return "badge-success";
    case "upcoming": return "badge-info";
    case "rolling": return "badge-teal";
    case "closed": return "badge-neutral";
    case "suspended": return "badge-warning";
    case "cancelled": return "badge-danger";
    default: return "badge-neutral";
  }
}
export function validityClass(v) {
  switch (v) {
    case "verified": return "badge-success";
    case "needs_review": return "badge-info";
    case "partial_unknown": return "badge-neutral";
    case "outdated": return "badge-warning";
    case "conflicting": return "badge-danger";
    default: return "badge-neutral";
  }
}

export function statusBadges(r) {
  const out = [];
  if (r.recordType === "need") {
    out.push(`<span class="badge badge-violet">${icon("lightbulb", 13)} ${esc(t("badge.need"))}</span>`);
  } else if (r.recordType === "archive" || r.archive || r.archivedProject) {
    out.push(`<span class="badge badge-neutral">${icon("folder-open", 13)} ${esc(t("badge.archive"))}</span>`);
  } else {
    out.push(`<span class="badge ${statusClass(r.acceptanceStatus)}">${esc(t("status." + r.acceptanceStatus))}</span>`);
  }
  if (r.isExtended && r.acceptanceStatus !== "cancelled") out.push(`<span class="badge badge-info">${esc(t("badge.extended"))}</span>`);
  if (r.hasAmendment) out.push(`<span class="badge badge-warning">${esc(t("badge.amended"))}</span>`);
  if (r.rollingAcceptance && r.recordType === "opportunity") out.push(`<span class="badge badge-teal">${esc(t("badge.rollingAcceptance"))}</span>`);
  if (r.mandatoryPreRegistration && r.recordType === "opportunity") {
    if (r.mandatoryPreRegistrationPassed) out.push(`<span class="badge badge-danger">${esc(t("badge.preregPassed"))}</span>`);
    else out.push(`<span class="badge badge-warning">${esc(t("badge.prereg"))}</span>`);
  }
  if (r.recordType === "opportunity" && !r.deadlineDate && !r.rollingAcceptance && r.acceptanceStatus !== "cancelled") {
    out.push(`<span class="badge badge-neutral">${esc(t("badge.unknownDeadline"))}</span>`);
  }
  return out.join("");
}

export function orgColor(id = "") {
  const cols = ["teal", "violet", "warn", ""];
  let h = 0;
  for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) % 997;
  return cols[h % cols.length];
}
export function logoBadge(org, fallback = "PN") {
  const abbr = (org?.abbr || fallback || "PN").slice(0, 4).toUpperCase();
  return `<span class="logo-badge ${orgColor(org?.id || abbr)}" aria-hidden="true">${esc(abbr)}</span>`;
}

export function hostCountryText(r) {
  const hosts = r.hostCountries || [];
  if (!hosts.length) return t("common.notSpecified");
  return hosts.map((c) => countryLabel(c, getLang())).join("، ");
}

// Compact card used in search results, shelves and related lists.
export function oppCard(r, opts = {}) {
  const view = opts.view || "grid";
  const L = getLang();
  const saved = isSaved(r.id);
  const compared = isCompared(r.id);
  const title = L === "fa" ? r.fa : r.en;
  const altTitle = L === "fa" ? r.en : r.fa;
  const org = r.sponsor;
  const fund = fundingSummary(r, L);
  const summary = bi(r.summary, L);
  const hrefDetail = href(`opportunity/${r.id}/${r.slug || ""}`);
  const typeLabel = labelOf(OPPORTUNITY_TYPES[r.opportunityType]) || r.opportunityType;
  const dl = r.deadlineDate ? fmtShort(r.deadlineDate) : "";
  const soon = r.acceptanceStatus === "open" && r.daysLeft != null && r.daysLeft >= 0 && r.daysLeft <= 14;
  const badges = [];
  if (r.canonicalId) badges.push(`<span class="badge badge-neutral">${esc(t("badge.archive"))}</span>`);
  const geoTag = r.geographyUnknown
    ? `<span class="tag tag-warn" title="${esc(t("card.eligibilityUnknown"))}">${esc(t("badge.unknownDeadline")) === "" ? "" : esc(t("card.eligibilityUnknown"))}</span>`
    : "";
  const why = opts.why ? `<span class="result-why">${icon("sparkles", 13)} ${esc(opts.why)}</span>` : "";
  const archived = r.recordType === "archive" || r.archive;
  const deadlineHtml = r.recordType === "need"
    ? `<span class="deadline">${icon("calendar-plus", 14)} ${esc(fmtShort(r.publicationDate))}</span>`
    : r.rollingAcceptance
      ? `<span class="deadline">${icon("clock", 14)} ${esc(t("common.rolling"))}</span>`
      : dl
        ? `<span class="deadline ${soon ? "soon" : ""}">${icon("clock", 14)} ${esc(dl)}${r.daysLeft != null && r.daysLeft >= 0 && r.acceptanceStatus === "open" ? ` · ${esc(daysLabel(r))}` : ""}</span>`
        : `<span class="deadline">${icon("clock", 14)} ${esc(t("common.unknownDeadline"))}</span>`;
  const fundingHtml = archived
    ? `<span class="funding">${icon("check-check", 15)} ${esc(t("card.archiveLabel"))}</span>`
    : r.recordType === "need"
      ? `<span class="funding">${icon("lightbulb", 15)} ${esc(t("card.fundingUnknown"))}</span>`
      : fund.kind === "unknown"
        ? `<span class="funding">${icon("banknote", 15)} ${esc(t("card.fundingUnknown"))}</span>`
        : fund.kind === "na"
          ? `<span class="funding">${icon("banknote", 15)} ${esc(t("card.fundingNotApplicable"))}</span>`
          : `<span class="funding">${icon("banknote", 15)} ${esc(fund.text)}</span>`;
  const compareLabel = compared ? t("card.compareOn") : t("card.compare");
  return `<article class="opp-card" data-id="${esc(r.id)}">
    <div class="card-top">
      ${logoBadge(org, org?.abbr)}
      <div class="card-org">
        <b>${esc(org ? bi(org.fa || org.abbr, L) && (L === "fa" ? org.fa || org.en : org.en || org.fa) : countryLabel(r.country, L))}</b>
        <small>${flagImg(r.country, "")} ${esc(countryLabel(r.country, L))} · ${esc(typeLabel)}</small>
      </div>
      <div class="card-actions">
        <button type="button" class="icon-btn ${saved ? "is-active" : ""}" data-action="toggle-save" data-id="${esc(r.id)}" aria-pressed="${saved}" aria-label="${esc(saved ? t("card.unsave") : t("card.save"))}" title="${esc(saved ? t("card.unsave") : t("card.save"))}">${icon("bookmark", 19)}</button>
        <button type="button" class="icon-btn ${compared ? "is-active" : ""}" data-action="toggle-compare" data-id="${esc(r.id)}" aria-pressed="${compared}" aria-label="${esc(compareLabel)}" title="${esc(compareLabel)}">${icon("git-compare-arrows", 19)}</button>
      </div>
    </div>
    <h3><a href="${hrefDetail}">${esc(title)}</a></h3>
    ${altTitle && view !== "compact" ? `<div class="original-title" dir="${L === "fa" ? "ltr" : "rtl"}">${esc(altTitle)}</div>` : ""}
    ${opts.why === "__full__" ? "" : why}
    ${r.collection === "needs" ? `<span class="result-why">${icon("lightbulb", 13)} ${esc(bi(r.necessity, L) || t("card.needLabel"))}</span>` : ""}
    ${view !== "compact" && summary ? `<p class="card-summary clamp-2">${esc(summary)}</p>` : ""}
    ${view !== "compact" ? `<div class="card-statuses">${statusBadges(r)}${geoTag}</div>` : ""}
    <div class="card-meta">
      ${fundingHtml}
      ${deadlineHtml}
      ${r.recordType === "opportunity" && r.localHostRequired ? `<span class="tag tag-warn">${icon("building-2", 12)} ${esc(t("card.hostRequired"))}</span>` : ""}
      ${r.recordType === "opportunity" && view !== "compact" && r.iranParticipation === "allowed" ? `<span class="tag tag-ok">${esc(t("card.iranAllowed"))}</span>` : ""}
      <a class="card-open" href="${hrefDetail}">${esc(t("card.viewDetails"))} ${icon(getLang() === "fa" ? "arrow-left" : "arrow-right", 14)}</a>
    </div>
  </article>`;
}

export function emptyState(iconName, title, text = "", extra = "") {
  return `<div class="empty-state">${icon(iconName, 44)}<h3>${esc(title)}</h3>${text ? `<p>${esc(text)}</p>` : ""}${extra}</div>`;
}

export function pagination(page, pages, total, baseQuery, path = "search") {
  if (pages <= 1) return "";
  const cur = Number(page) || 1;
  const L = getLang();
  const btn = (p, label, opts = {}) => `<button type="button" data-action="goto-page" data-page="${p}" ${opts.current ? 'aria-current="page"' : ""} ${opts.disabled ? "disabled" : ""} aria-label="${esc(opts.aria || String(p))}">${label}</button>`;
  const parts = [];
  parts.push(btn(cur - 1, icon(L === "fa" ? "chevron-right" : "chevron-left", 16), { disabled: cur <= 1, aria: t("search.paginationPrev") }));
  const list = new Set([1, pages, cur, cur - 1, cur + 1]);
  if (cur <= 3) [2, 3, 4].forEach((x) => list.add(x));
  if (cur >= pages - 2) [pages - 1, pages - 2, pages - 3].forEach((x) => list.add(x));
  const nums = [...list].filter((x) => x >= 1 && x <= pages).sort((a, b) => a - b);
  let last = 0;
  for (const n of nums) {
    if (n - last > 1) parts.push(`<span aria-hidden="true" class="muted">…</span>`);
    parts.push(btn(n, L === "fa" ? String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]) : String(n), { current: n === cur, aria: `${t("common.page")} ${n}` }));
    last = n;
  }
  parts.push(btn(cur + 1, icon(L === "fa" ? "chevron-left" : "chevron-right", 16), { disabled: cur >= pages, aria: t("search.paginationNext") }));
  return `<nav class="pagination" aria-label="${esc(t("search.paginationLabel"))}" data-total="${total}">${parts.join("")}</nav>`;
}

// Share modal used on detail, program and static pages.
export function openShareModal({ title, url, text = "" }) {
  const L = getLang();
  const mail = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${text}\n${url}`)}`;
  const body = `<div class="stack">
    <p class="small muted">${esc(L === "fa" ? "این پیوند به همین صفحه در همین نسخه اشاره می‌کند." : "This link points to this page in this build.")}</p>
    <div class="field"><label for="share-url">${esc(t("common.copyLink"))}</label><input class="input ltr" id="share-url" readonly value="${esc(url)}"></div>
    <div class="row">
      <button type="button" class="btn btn-primary" data-action="copy-share-url">${icon("copy", 16)} ${esc(t("common.copy"))}</button>
      <a class="btn btn-outline" href="${esc(mail)}">${icon("mail", 16)} ${esc(L === "fa" ? "اشتراک با ایمیل" : "Share by email")}</a>
      <button type="button" class="btn btn-outline" data-action="print-page">${icon("printer", 16)} ${esc(t("common.print"))}</button>
    </div>
    <div class="notice notice-neutral">${icon("info", 16)}<span>${esc(L === "fa" ? "اگر صفحه را از فایل محلی (file://) باز کرده‌اید، پیوند برای دیگران قابل استفاده نیست." : "If you opened this page from a local file (file://), the link will not open for other people.")}</span></div>
  </div>`;
  openModal({ title: t("common.share"), body });
  const btn = document.querySelector('[data-action="copy-share-url"]');
  if (btn) {
    btn.addEventListener("click", async () => {
      const ok = await copyText(url);
      toast(ok ? t("common.copied") : t("common.copy"));
    });
  }
}

export function shareRecord(r) {
  const L = getLang();
  const title = L === "fa" ? r.fa : r.en;
  const url = absLink(`opportunity/${r.id}/${r.slug || ""}`);
  openShareModal({ title, url, text: bi(r.summary, L) });
}

export function personalStatusLabel(s) {
  return s && PERSONAL_STATUS[s] ? labelOf(PERSONAL_STATUS[s]) : "";
}
export function personalStatusOptions() {
  return Object.entries(PERSONAL_STATUS).map(([k, v]) => `<option value="${esc(k)}">${esc(labelOf(v))}</option>`).join("");
}

export function safeExternal(url, label, cls = "btn btn-outline btn-sm") {
  const u = safeHref(url);
  if (!u) return "";
  return `<a class="${cls}" href="${esc(u)}" target="_blank" rel="noopener noreferrer nofollow">${icon("external-link", 15)} ${esc(label)}</a>`;
}

export function noticeBox(kind, iconName, html) {
  return `<div class="notice ${kind ? "notice-" + kind : ""}">${icon(iconName || "info", 17)}<div>${html}</div></div>`;
}

// Export a set of records as CSV.
export function exportRecords(records) {
  const L = getLang();
  const header = L === "fa" ? ["شناسه", "عنوان", "حامی", "کشور", "نوع", "مهلت", "وضعیت پذیرش", "اعتبار", "لینک"] : ["ID", "Title", "Sponsor", "Country", "Type", "Deadline", "Acceptance", "Validity", "Link"];
  const cell = (v) => {
    let s = String(v ?? "");
    if (/^[=+\-@]/.test(s)) s = "'" + s;
    return `"${s.replaceAll('"', '""')}"`;
  };
  const rows = [header.map(cell).join(",")];
  for (const r of records) {
    rows.push([r.internalId, L === "fa" ? r.fa : r.en, r.sponsor ? (L === "fa" ? r.sponsor.fa : r.sponsor.en) : "", r.country, r.opportunityType, r.deadlineDate || (r.rollingAcceptance ? "rolling" : "unknown"), r.acceptanceStatus, r.dataValidity, r.officialAnnouncementUrl || ""].map(cell).join(","));
  }
  const ok = download(`pajouhnama-results-${new Date().toISOString().slice(0, 10)}.csv`, "\uFEFF" + rows.join("\r\n"), "text/csv;charset=utf-8");
  toast(ok ? (getLang() === "fa" ? "فایل CSV ساخته شد." : "CSV file created.") : t("common.errorText"));
}

export { daysUntil, formatDate, formatShortDate, fundingSummary, formatMoneyValue, num, countryLabel, organizationById };

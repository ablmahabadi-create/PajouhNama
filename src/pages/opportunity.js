// Opportunity detail page (§18). Full record display, eligibility check,
// document checklist, timeline/history, related items, compare, save, actions.
import { t, getLang, bi, num, labelOf } from "../core/i18n.js";
import { esc, icon, openModal, toast, confirmDialog, download, copyText } from "../core/dom.js";
import { href, navigate } from "../core/router.js";
import { opportunityService } from "../services/data.js";
import { eligibilityService } from "../services/eligibility.js";
import { getState, update } from "../core/store.js";
import { isSaved, isCompared, toggleSave, toggleCompare, listCompare, saveEligibilityResult, getEligibilityResult, addNote, listNotes, toggleDocument, getDocumentChecklist, recordView, setPersonalStatus, setNextAction, setInternalDeadline } from "../services/personal.js";
import { fmtDate, fmtShort, daysUntil } from "../core/date.js";
import { fundingSummary, formatMoneyValue } from "../core/money.js";
import { OPPORTUNITY_TYPES, SUPPORT_TYPES, APPLICANT_TYPES, DOC_TYPES, CHANGE_TYPES, PERSONAL_STATUS } from "../data/catalogs.js";
import { countryLabel } from "../data/countries.js";
import { organizationById } from "../data/organizations.js";
import { safeExternal } from "../ui/components.js";
import { buildICS, exportICS, collectCalendarEvents } from "../services/actions.js";
function flagImg(code) {
  const known = ["au", "ch", "eu", "gb", "ca", "de"];
  if (known.includes(code)) return `<img class="flag" src="assets/flags/${esc(code)}.png" alt="" width="20" height="14" loading="lazy">`;
  return `<span class="flag-code" aria-hidden="true">${esc(String(code || "").toUpperCase())}</span>`;
}
export function render(route) {
  const L = getLang();
  const id = route.segments[1];
  const { opportunityById } = require("../data/opportunities.js");
  const rec = opportunityById ? opportunityById[String(id)] : null;
  if (!rec) {
    return `<div class="container section"><div class="empty-state">${icon("alert-circle", 44)}<h1>${esc(t("common.notFoundTitle"))}</h1><p>${esc(t("common.notFoundText"))}</p><a class="btn btn-primary" href="${href("")}">${esc(t("common.goHome"))}</a></div></div>`;
  }
  recordView(rec.id);
  const Ltitle = L === "fa" ? rec.fa : rec.en;
  const org = rec.sponsor ? (L === "fa" ? rec.sponsor.fa : rec.sponsor.en) : countryLabel(rec.country, L);
  const fund = fundingSummary(rec, L);
  const saved = isSaved(rec.id);
  const compared = isCompared(rec.id);
  const elig = getEligibilityResult(rec.id);
  const notes = listNotes(rec.id);
  const checklist = getDocumentChecklist(rec.id);
  const days = rec.deadlineDate ? daysUntil(rec.deadlineDate) : null;

  const changeHtml = (rec.changes || []).map((c) => {
    const when = c.at ? fmtShort(c.at) : t("common.notSpecified");
    const typeLabel = labelOf(CHANGE_TYPES[c.type]) || c.type;
    return `<div class="change-row"><span class="change-date">${esc(when)}</span><span class="change-type">${esc(typeLabel)}</span><span class="change-note">${esc(bi(c.note, L) || "")}</span></div>`;
  }).join("");

  const docRows = (rec.documents || []).map((d) => {
    const done = !!checklist[d.id];
  return `
  <section class="detail-page">
    <div class="container">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <ol>
          <li><a href="${href("")}">${esc(t("nav.home"))}</a></li>
          <li><a href="${href("search", { collection: rec.collection || "all" })}">${esc(t("search.resultsTitle"))}</a></li>
          <li><span aria-current="page">${esc(Ltitle)}</span></li>
        </ol>
      </nav>
      <article class="detail-card">
        <header class="detail-head">
          <div class="detail-badges">
            ${rec.recordType === "need" ? `<span class="badge badge-violet">${icon("lightbulb", 14)} ${esc(t("badge.need"))}</span>` : ""}
            ${rec.recordType === "archive" ? `<span class="badge badge-neutral">${icon("folder-open", 14)} ${esc(t("badge.archive"))}</span>` : ""}
            ${rec.acceptanceStatus ? `<span class="badge ${rec.acceptanceStatus === "open" ? "badge-success" : rec.acceptanceStatus === "closed" ? "badge-danger" : "badge-info"}">${esc(t("status." + rec.acceptanceStatus))}</span>` : ""}
            ${rec.isExtended ? `<span class="badge badge-info">${esc(t("badge.extended"))}</span>` : ""}
            ${rec.hasAmendment ? `<span class="badge badge-warning">${esc(t("badge.amended"))}</span>` : ""}
            ${rec.dataValidity ? `<span class="badge ${rec.dataValidity === "verified" ? "badge-success" : rec.dataValidity === "outdated" ? "badge-warning" : "badge-neutral"}">${esc(t("validity." + rec.dataValidity))}</span>` : ""}
          </div>
          <h1>${esc(Ltitle)}</h1>
          ${rec.en && L === "fa" ? `<div class="original-title" dir="ltr">${esc(rec.en)}</div>` : rec.fa && L === "en" ? `<div class="original-title" dir="rtl">${esc(rec.fa)}</div>` : ""}
          <div class="detail-meta-row">
            <div class="meta-cell"><span class="meta-k">${esc(t("detail.sponsor"))}</span><span class="meta-v">${esc(org)}</span></div>
            <div class="meta-cell"><span class="meta-k">${esc(t("detail.country"))}</span><span class="meta-v">${flagImg(rec.country)} ${esc(countryLabel(rec.country, L))}</span></div>
            <div class="meta-cell"><span class="meta-k">${esc(t("detail.type"))}</span><span class="meta-v">${esc(labelOf(OPPORTUNITY_TYPES[rec.opportunityType]) || rec.opportunityType)}</span></div>
            <div class="meta-cell"><span class="meta-k">${esc(t("detail.support"))}</span><span class="meta-v">${esc(labelOf(SUPPORT_TYPES[rec.supportType]) || rec.supportType)}</span></div>
          </div>
          <div class="detail-actions">
            <button type="button" class="btn ${saved ? "btn-outline is-active" : "btn-primary"}" data-action="toggle-save" data-id="${esc(rec.id)}">${icon("bookmark", 18)} ${esc(saved ? t("card.unsave") : t("card.save"))}</button>
            <button type="button" class="btn btn-outline" data-action="toggle-compare" data-id="${esc(rec.id)}">${icon("git-compare-arrows", 18)} ${esc(compared ? t("card.compareOn") : t("card.compare"))}</button>
            <a class="btn btn-outline" href="${href("compare")}">${icon("layout-grid", 16)} ${esc(t("nav.compare"))}</a>
          </div>
        </header>
    return `<tr><td>${esc(bi(d.title, L) || d.type)}</td><td><span class="badge ${done ? "badge-success" : "badge-neutral"}">${done ? esc(t("card.done")) : esc(t("card.pending"))}</span></td><td><label class="check"><input type="checkbox" data-doc="${esc(d.id)}" ${done ? "checked" : ""}><span>${esc(bi(d.title, L) || d.type)}</span></label></td></tr>`;
  }).join("");
          <section class="detail-section" id="detail-eligibility">
            <h2>${icon("shield-user", 18)} ${esc(t("detail.eligibilityTitle"))}</h2>
            <p class="muted">${esc(t("detail.eligibilitySub"))}</p>
            <div class="eligibility-grid">
              <div class="elig-cell"><span class="meta-k">${esc(t("detail.applicantType"))}</span><span class="meta-v">${(rec.eligibleApplicantTypes || []).map((x) => labelOf(APPLICANT_TYPES[x]) || x).join("، ")}</span></div>
              <div class="elig-cell"><span class="meta-k">${esc(t("detail.degree"))}</span><span class="meta-v">${(rec.academicDegrees || []).join("، ") || t("common.notSpecified")}</span></div>
              <div class="elig-cell"><span class="meta-k">${esc(t("detail.careerStage"))}</span><span class="meta-v">${(rec.careerStages || []).join("، ") || t("common.notSpecified")}</span></div>
              <div class="elig-cell"><span class="meta-k">${esc(t("detail.role"))}</span><span class="meta-v">${(rec.eligibleRoles || []).join("، ") || t("common.notSpecified")}</span></div>
            </div>
            ${elig ? `
            <div class="elig-result">
              <h3>${icon(elig.verdict === "compatible" ? "check-circle" : elig.verdict === "mismatch" ? "alert-circle" : "help-circle", 16)} ${esc(elig.message.fa || elig.message.en)}</h3>
              <ul class="elig-conditions">${elig.conditions.map((c) => `<li><b>${esc(c.title[L] || c.title.fa)}:</b> ${esc(c.reason[L] || c.reason.fa || "")} <span class="badge ${c.result === "compatible" ? "badge-success" : c.result === "mismatch" ? "badge-danger" : "badge-neutral"}">${esc(t("fit." + c.result))}</span></li>`).join("")}</ul>
              <p class="small muted">${esc(t("detail.eligibilityDisclaimer"))}</p>
              <button type="button" class="btn btn-outline btn-sm" data-action="check-eligibility">${esc(t("detail.checkMyEligibility"))}</button>
            </div>` : `<button type="button" class="btn btn-primary" data-action="check-eligibility">${esc(t("detail.checkMyEligibility"))}</button>`}
          </section>
          <section class="detail-section">
            <h2>${icon("globe", 18)} ${esc(t("detail.geography"))}</h2>
            <div class="meta-grid">
              <div><span class="meta-k">${esc(t("detail.hostCountry"))}</span><span class="meta-v">${(rec.hostCountries || []).map((c) => countryLabel(c, L)).join("، ") || t("common.notSpecified")}</span></div>
              <div><span class="meta-k">${esc(t("detail.execCountry"))}</span><span class="meta-v">${(rec.eligibleProjectCountries || []).map((c) => countryLabel(c, L)).join("، ") || t("common.notSpecified")}</span></div>
              <div><span class="meta-k">${esc(t("detail.applicantCountry"))}</span><span class="meta-v">${(rec.eligibleApplicantCountries || []).map((c) => countryLabel(c, L)).join("، ") || t("common.notSpecified")}</span></div>
              <div><span class="meta-k">${esc(t("detail.residence"))}</span><span class="meta-v">${(rec.eligibleResidence || []).map((c) => countryLabel(c, L)).join("، ") || t("common.notSpecified")}</span></div>
              <div><span class="meta-k">${esc(t("detail.nationality"))}</span><span class="meta-v">${(rec.eligibleNationalities || []).map((c) => countryLabel(c, L)).join("، ") || t("common.notSpecified")}</span></div>
              <div><span class="meta-k">${esc(t("detail.iranParticipation"))}</span><span class="meta-v">${esc(t("detail.iran." + rec.iranParticipation)) || esc(rec.iranParticipation || t("common.notSpecified"))}</span></div>
              <div><span class="meta-k">${esc(t("detail.iranExecution"))}</span><span class="meta-v">${esc(t("detail.iran." + rec.iranExecution)) || esc(rec.iranExecution || t("common.notSpecified"))}</span></div>
              <div><span class="meta-k">${esc(t("detail.remote"))}</span><span class="meta-v">${esc(rec.remoteParticipationAllowed === true ? t("common.yes") : rec.remoteParticipationAllowed === false ? t("common.no") : t("common.unknown"))}</span></div>
            </div>
          </section>
          <section class="detail-section">
            <h2>${icon("banknote", 18)} ${esc(t("detail.funding"))}</h2>
            <div class="meta-grid">
              <div><span class="meta-k">${esc(t("detail.amount"))}</span><span class="meta-v">${esc(fund.text || t("card.fundingUnknown"))}</span></div>
              <div><span class="meta-k">${esc(t("detail.currency"))}</span><span class="meta-v">${esc(rec.currency || t("common.notSpecified"))}</span></div>
              <div><span class="meta-k">${esc(t("detail.coFunding"))}</span><span class="meta-v">${esc(rec.coFundingRequired ? t("common.yes") : t("common.no"))}</span></div>
              <div><span class="meta-k">${esc(t("detail.indirectCosts"))}</span><span class="meta-v">${esc(rec.indirectCostsAllowed ? t("common.yes") : t("common.no"))}</span></div>
            </div>
            ${rec.programBudget ? `<p class="small muted">${esc(t("detail.programBudgetNote", { n: num(rec.programBudget) }))}</p>` : ""}
          </section>
          <section class="detail-section">
            <h2>${icon("clock", 18)} ${esc(t("detail.timeline"))}</h2>
            <div class="timeline">
              ${(rec.events || []).map((e) => `<div class="timeline-row"><span class="time-date">${esc(fmtDate(e.date))}</span><span class="time-event">${esc(bi(e.title, L))}</span>${e.note ? `<span class="time-note">${esc(bi(e.note, L))}</span>` : ""}</div>`).join("") || `<div class="empty-state small">${icon("clock", 24)}<p>${esc(t("detail.noTimeline"))}</p></div>`}
            </div>
            ${days != null ? `<div class="deadline-banner">${icon("alert-circle", 18)} <b>${esc(t("detail.daysLeft", { n: num(days) }))}</b> ${esc(days <= 0 ? t("detail.deadlinePassed") : t("detail.daysLeftText"))}</div>` : `<div class="notice notice-neutral">${icon("clock", 16)} ${esc(t("detail.unknownDeadline"))}</div>`}
          </section>
          <section class="detail-section">
            <h2>${icon("file-check", 18)} ${esc(t("detail.documents"))}</h2>
            <table class="doc-table"><thead><tr><th>${esc(t("detail.document"))}</th><th>${esc(t("detail.status"))}</th><th>${esc(t("detail.done"))}</th></tr></thead><tbody>${docRows}</tbody></table>
          </section>
          <section class="detail-section">
            <h2>${icon("send", 18)} ${esc(t("detail.howToApply"))}</h2>
            <p>${esc(bi(rec.howToApply, L) || t("common.notSpecified"))}</p>
            ${rec.officialAnnouncementUrl ? `<p>${safeExternal(rec.officialAnnouncementUrl, t("detail.openOfficialSource"))}</p>` : `<p class="small muted">${esc(t("detail.noOfficialLink"))}</p>`}
          </section>
          <section class="detail-section">
            <h2>${icon("book-open", 18)} ${esc(t("detail.sources"))}</h2>
            <p>${esc(bi(rec.sourceNote, L) || t("detail.sourcesSub"))}</p>
            <ul>${(rec.sources || []).map((s) => `<li><a href="${safeExternal(s.url, "#")}" target="_blank" rel="noopener noreferrer nofollow">${esc(s.label || s.url)}</a></li>`).join("") || `<li class="muted">${esc(t("detail.noSources"))}</li>`}</ul>
          </section>
          <section class="detail-section">
            <h2>${icon("history", 18)} ${esc(t("detail.changeHistory"))}</h2>
            <div class="changes-list">${changeHtml || `<p class="muted">${esc(t("detail.noChanges"))}</p>`}</div>
          </section>
          <section class="detail-section">
            <h2>${icon("sparkles", 18)} ${esc(t("detail.related"))}</h2>
            <div class="related-grid">
              <div class="related-group"><h4>${esc(t("detail.similar"))}</h4><div class="compact-list">[]</div></div>
              <div class="related-group"><h4>${esc(t("detail.sameSponsor"))}</h4><div class="compact-list">[]</div></div>
              <div class="related-group"><h4>${esc(t("detail.previousRounds"))}</h4><div class="compact-list">[]</div></div>
            </div>
          </section>
        </div>
      </article>
      <aside class="detail-side">
        <div class="side-panel quick-actions">
          <h3>${esc(t("detail.actions"))}</h3>
          <button type="button" class="btn btn-primary btn-block" data-action="add-note">${icon("note", 16)} ${esc(t("detail.addNote"))}</button>
          <button type="button" class="btn btn-outline btn-block" data-action="set-status">${icon("circle-check", 16)} ${esc(t("detail.setStatus"))}</button>
          <button type="button" class="btn btn-outline btn-block" data-action="add-task">${icon("check-check", 16)} ${esc(t("detail.addPlannerTask"))}</button>
          <button type="button" class="btn btn-outline btn-block" data-action="ics-download">${icon("calendar-days", 16)} ${esc(t("detail.downloadICS"))}</button>
          <button type="button" class="btn btn-outline btn-block" data-share-record data-id="${esc(rec.id)}">${icon("share-2", 16)} ${esc(t("common.share"))}</button>
        </div>
        ${notes.length ? `
        <div class="side-panel notes-panel">
          <h3>${icon("note", 18)} ${esc(t("detail.notes"))}</h3>
          <ul>${notes.map((n) => `<li><b>${esc(n.title || t("detail.untitled"))}</b><p>${esc(n.text)}</p><small>${esc(fmtShort(n.updatedAt))}</small></li>`).join("")}</ul>
        </div>` : ""}
      </aside>
    </div>
  </section>`;
}
export function bind(route) {
  const L = getLang();
  const id = route.segments[1];
  const { opportunityById } = require("../data/opportunities.js");
  const rec = opportunityById ? opportunityById[String(id)] : null;

  document.querySelectorAll('[data-action="toggle-save"]').forEach((b) => {
    b.addEventListener("click", () => {
      const now = toggleSave(id);
      b.classList.toggle("is-active", now);
      b.setAttribute("aria-pressed", String(now));
      toast(now ? t("common.saved") : t("common.unsave"));
    });
  });

  document.querySelectorAll('[data-action="toggle-compare"]').forEach((b) => {
    b.addEventListener("click", () => {
      const res = toggleCompare(id);
      if (res.full) toast(t("compare.maxReached"));
      else toast(res.added ? t("common.addedToCompare") : t("common.removedFromCompare"));
    });
  });

  document.querySelectorAll('[data-doc]').forEach((cb) => {
    cb.addEventListener("change", () => {
      const docId = cb.dataset.doc;
      toggleDocument(id, docId);
      toast(t("common.saved"));
    });
  });

  document.querySelectorAll('[data-action="add-note"]').forEach((b) => {
    b.addEventListener("click", () => {
      const text = prompt(t("detail.notePrompt"));
      if (text && text.trim()) {
        try {
          addNote(id, { title: "", text: text.trim() });
          toast(t("common.saved"));
        } catch { toast(t("common.errorText")); }
      }
    });
  });

  document.querySelectorAll('[data-action="set-status"]').forEach((b) => {
    b.addEventListener("click", () => {
      const status = prompt(t("detail.statusPrompt"));
      if (status) {
        setPersonalStatus(id, status);
        toast(t("common.saved"));
      }
    });
  });

  document.querySelectorAll('[data-action="add-task"]').forEach((b) => {
    b.addEventListener("click", () => {
      const title = prompt(t("detail.taskPrompt"));
      if (title && title.trim()) {
        import("../services/personal.js").then((m) => m.createTask({ opportunityId: id, title: title.trim() })).then(() => toast(t("common.saved"))).catch(() => toast(t("common.errorText")));
      }
    });
  });

  document.querySelectorAll('[data-action="ics-download"]').forEach((b) => {
    b.addEventListener("click", () => {
      const events = collectCalendarEvents(getState().personal).filter((e) => e.opportunityId === id);
      exportICS(events, `pajouhnama-${id}.ics`);
    });
  });

  document.querySelectorAll('[data-share-record]').forEach((b) => {
    b.addEventListener("click", async () => {
      const url = href(`opportunity/${id}/${route.segments[2] || ""}`);
      const ok = await copyText(url);
      toast(ok ? t("common.copied") : t("common.copyFailed"));
    });
  });

  document.querySelectorAll('[data-action="check-eligibility"]').forEach((b) => {
    b.addEventListener("click", async () => {
      try {
        const res = await eligibilityService.check(rec, {}, L);
        saveEligibilityResult(id, res, {});
        const verdict = res.message[L] || res.message.fa || res.message.en;
        toast(verdict || t("detail.eligibilityChecked"));
      } catch { toast(t("common.errorText")); }
    });
  });
}

export function title(route) {
  const id = route.segments[1];
  const { opportunityById } = require("../data/opportunities.js");
  const r = opportunityById ? opportunityById[String(id)] : null;
  return r ? (getLang() === "fa" ? r.fa : r.en) : t("detail.title");
}
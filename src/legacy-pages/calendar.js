// Calendar page (§24). Month/list view, ICS export, reminders.
import { t, getLang, bi, num } from "../core/i18n.js";
import { esc, icon } from "../core/dom.js";
import { href } from "../core/router.js";
import { getState } from "../core/store.js";
import { collectCalendarEvents, exportICS } from "../services/actions.js";

export function render(route) {
  const L = getLang();
  const events = collectCalendarEvents(getState().personal);
  return `
  <section class="calendar-page">
    <div class="container">
      <h1>${icon("calendar-days", 24)} ${esc(t("calendar.title"))}</h1>
      <p class="muted">${esc(t("calendar.sub"))}</p>
      <div class="row row-wrap" style="margin-bottom:var(--sp-4)">
        <button type="button" class="btn btn-outline btn-sm" id="view-month">${esc(t("calendar.viewMonth"))}</button>
        <button type="button" class="btn btn-outline btn-sm" id="view-list">${esc(t("calendar.viewList"))}</button>
        <button type="button" class="btn btn-primary btn-sm" id="export-ics">${icon("download", 16)} ${esc(t("calendar.exportICS"))}</button>
      </div>
      <div class="calendar-grid" id="calendar-month" style="display:none">
        <div class="weekdays">${["sun","mon","tue","wed","thu","fri","sat"].map((d) => `<div>${esc(t("calendar." + d))}</div>`).join("")}</div>
        <div class="calendar-days">${[...Array(35)].map((_, i) => `<div class="cal-day">${i + 1}</div>`).join("")}</div>
      </div>
      <div class="event-list" id="calendar-list">
        <h3>${esc(t("calendar.upcoming"))}</h3>
        <ul>${events.slice(0, 10).map((e) => `<li><b>${esc(bi(e.title, L))}</b><br><small>${esc(e.date)} ${esc(e.time || "")}</small></li>`).join("") || `<li class="muted">${esc(t("calendar.noEvents"))}</li>`}</ul>
      </div>
    </div>
  </section>`;
}

export function bind(route) {
  document.getElementById("export-ics")?.addEventListener("click", () => {
    const events = collectCalendarEvents(getState().personal);
    exportICS(events, "pajouhnama-calendar.ics");
    toast(t("calendar.icsExported"));
  });
  document.getElementById("view-month")?.addEventListener("click", () => {
    document.getElementById("calendar-month").style.display = "grid";
    document.getElementById("calendar-list").style.display = "none";
  });
  document.getElementById("view-list")?.addEventListener("click", () => {
    document.getElementById("calendar-month").style.display = "none";
    document.getElementById("calendar-list").style.display = "block";
  });
}

export function title() {
  return t("calendar.title");
}
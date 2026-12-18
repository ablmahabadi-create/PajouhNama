// Sharing, export, print and calendar (ICS) helpers — all local.
import { buildHash } from "../core/router.js";
import { buildICS, shift, todayISO, daysUntil } from "../core/date.js";
import { csvLine } from "../core/validate.js";
import { download } from "../core/dom.js";
import { opportunityById } from "../data/opportunities.js";

export function absoluteShareUrl(lang, path, query = {}) {
  try {
    const base = location.href.split("#")[0];
    return base + buildHash(lang, path, query);
  } catch {
    return "";
  }
}

export function isFileProtocol() {
  try {
    return location.protocol === "file:";
  } catch {
    return false;
  }
}

export async function shareContent({ title = "", text = "", url = "" }) {
  try {
    if (typeof navigator !== "undefined" && navigator.share && !isFileProtocol()) {
      await navigator.share({ title, text, url });
      return "web-share";
    }
  } catch {
    /* fallthrough */
  }
  return "unsupported";
}

export function mailtoLink(subject, body) {
  return `mailto:?subject=${encodeURIComponent(subject || "")}&body=${encodeURIComponent(body || "")}`;
}

export function exportJSON(data, filename = "pajouhnama-export.json") {
  return download(filename, JSON.stringify(data, null, 2), "application/json;charset=utf-8");
}

// CSV export with BOM and formula-injection protection (prefix "'").
export function exportRecordsCSV(records, lang = "fa") {
  const header = lang === "fa"
    ? ["شناسه", "عنوان", "حامی", "کشور", "نوع", "مهلت", "وضعیت پذیرش", "اعتبار", "لینک"]
    : ["ID", "Title", "Sponsor", "Country", "Type", "Deadline", "Acceptance", "Validity", "Link"];
  const lines = [csvLine(header)];
  for (const r of records) {
    lines.push(
      csvLine([
        r.internalId,
        lang === "fa" ? r.fa : r.en,
        lang === "fa" ? r.sponsor?.fa || "" : r.sponsor?.en || "",
        r.country,
        r.opportunityType,
        r.deadlineDate || (r.rollingAcceptance ? "rolling" : "unknown"),
        r.acceptanceStatus,
        r.dataValidity,
        r.officialAnnouncementUrl || "",
      ]),
    );
  }
  return download(`pajouhnama-${todayISO()}.csv`, "\uFEFF" + lines.join("\r\n"), "text/csv;charset=utf-8");
}

export function printView() {
  try {
    window.print();
    return true;
  } catch {
    return false;
  }
}

// ---- Calendar events ------------------------------------------------------
export function collectCalendarEvents(personal, { lang = "fa" } = {}) {
  const events = [];
  const savedEntries = Object.entries(personal.saved || {}).filter(([, u]) => u.isSaved);
  const savedMap = Object.fromEntries(savedEntries);
  for (const [oppId, u] of savedEntries) {
    const r = opportunityById[oppId];
    if (!r) continue;
    const base = { opportunityId: oppId, title: { fa: r.fa, en: r.en }, folderIds: u.folderIds || [], timezone: r.timezone || "", url: r.officialAnnouncementUrl || "" };
    if (r.deadlineDate && !r.isCancelled && !r.isSuspended) {
      events.push({ ...base, id: `deadline-${oppId}`, type: "deadline", uid: `dl-${oppId}-${r.deadlineDate}`, date: r.deadlineDate, time: r.deadlineTime || "", title: base.title });
    }
    if (r.preRegistrationDate && !r.isCancelled) {
      events.push({ ...base, id: `prereg-${oppId}`, type: "prereg", uid: `pre-${oppId}-${r.preRegistrationDate}`, date: r.preRegistrationDate, time: "", note: { fa: r.mandatoryPreRegistration ? "پیش‌ثبت‌نام اجباری" : "پیش‌ثبت‌نام", en: r.mandatoryPreRegistration ? "Mandatory pre-registration" : "Pre-registration" } });
    }
    if (r.shortProposalDeadline) {
      events.push({ ...base, id: `short-${oppId}`, type: "short", uid: `short-${oppId}-${r.shortProposalDeadline}`, date: r.shortProposalDeadline, time: "", note: { fa: "مهلت پیشنهاد اولیه", en: "Preliminary proposal deadline" } });
    }
    if (u.internalDeadline && !r.isCancelled) {
      events.push({ ...base, id: `internal-${oppId}`, type: "internal", uid: `int-${oppId}-${u.internalDeadline}`, date: u.internalDeadline, time: "", note: { fa: "مهلت داخلی شخصی", en: "Personal internal deadline" } });
    }
  }
  for (const t of personal.tasks || []) {
    if (!t.dueDate) continue;
    const r = t.opportunityId ? opportunityById[t.opportunityId] : null;
    events.push({ id: `task-${t.id}`, type: "task", uid: `task-${t.id}-${t.dueDate}`, date: t.dueDate, time: "", title: { fa: t.title, en: t.title }, opportunityId: t.opportunityId || "", taskId: t.id, notes: t.notes, status: t.status, folderIds: r ? savedMap[t.opportunityId]?.folderIds || [] : [] });
  }
  for (const rem of personal.reminders || []) {
    if (!rem.enabled) continue;
    let date = "";
    const r = opportunityById[rem.opportunityId];
    if (rem.mode === "relative" && r?.deadlineDate) {
      if (r.isCancelled || r.isSuspended) continue; // reminders stop for cancelled/suspended calls
      date = shift(-rem.daysBefore, new Date(r.deadlineDate + "T12:00:00"));
    } else if (rem.mode === "absolute") date = rem.date;
    if (!date) continue;
    const title = rem.title || (r ? (lang === "fa" ? r.fa : r.en) : "Reminder");
    events.push({ id: `rem-${rem.id}`, type: "reminder", uid: `rem-${rem.id}-${date}`, date, time: rem.time || "", timezone: rem.timezone || "", title: { fa: title, en: title }, opportunityId: rem.opportunityId, reminderId: rem.id, note: rem.note ? { fa: rem.note, en: rem.note } : null, folderIds: r ? savedMap[rem.opportunityId]?.folderIds || [] : [] });
  }
  // dedupe by uid
  const seen = new Set();
  return events.filter((e) => {
    if (seen.has(e.uid)) return false;
    seen.add(e.uid);
    return true;
  });
}

export function eventsToICS(events) {
  return buildICS(
    events.map((e) => ({
      uid: e.uid || e.id,
      date: e.date,
      time: e.time,
      timezone: e.timezone,
      title: typeof e.title === "object" ? `${e.title.fa} / ${e.title.en}` : e.title,
      description: e.note ? `${e.note.fa} / ${e.note.en}` : "",
      url: e.url || "",
      reminderDays: e.type === "deadline" ? 1 : undefined,
    })),
  );
}

export function exportICS(events, filename = "pajouhnama-calendar.ics") {
  return download(filename, eventsToICS(events), "text/calendar;charset=utf-8");
}

export function upcomingReminders(personal, days = 14) {
  const events = collectCalendarEvents(personal);
  return events
    .filter((e) => ["deadline", "reminder", "task", "internal", "prereg", "short"].includes(e.type))
    .map((e) => ({ ...e, daysLeft: daysUntil(e.date) }))
    .filter((e) => e.daysLeft != null && e.daysLeft >= 0 && e.daysLeft <= days)
    .sort((a, b) => a.daysLeft - b.daysLeft);
}

export const shareService = {
  absoluteShareUrl, shareContent, mailtoLink, exportJSON, exportRecordsCSV, printView, exportICS, collectCalendarEvents, eventsToICS, upcomingReminders,
};

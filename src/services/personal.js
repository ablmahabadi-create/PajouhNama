// Personal workspace service: saved items, folders, notes, statuses, compare,
// saved searches, notifications, tasks, reminders, follows, history, reports.
import { getState, update, nextId, userOpportunityState, storageInfo, storage, resetState } from "../core/store.js";
import { todayISO } from "../core/date.js";
import { LIMITS } from "../config.js";
import { opportunityById } from "../data/opportunities.js";
import { searchOpportunities } from "./search.js";

const P = () => getState().personal;

function touch(entry) {
  entry.updatedAt = todayISO();
  return entry;
}
function ensureEntry(personal, id) {
  const key = String(id);
  if (!personal.saved[key]) personal.saved[key] = userOpportunityState(key);
  return personal.saved[key];
}
function mutate(fn) {
  let result;
  update((s) => {
    result = fn(s.personal, s.prefs, s);
  });
  return result;
}

// ---- Saved items ----------------------------------------------------------
export function isSaved(id) {
  return !!P().saved[String(id)]?.isSaved;
}
export function isCompared(id) {
  return (P().compare || []).includes(String(id));
}
export function listSaved({ folderId = "", q = "", sort = "savedAt", status = "", tag = "" } = {}) {
  const p = P();
  let items = Object.entries(p.saved)
    .filter(([, u]) => u.isSaved)
    .map(([id, u]) => ({ id, state: u, record: opportunityById[id] }))
    .filter((x) => x.record);
  if (folderId === "__none__") items = items.filter((x) => !(x.state.folderIds || []).length);
  else if (folderId) items = items.filter((x) => (x.state.folderIds || []).includes(folderId));
  if (status) items = items.filter((x) => x.state.personalStatus === status);
  if (tag) items = items.filter((x) => (x.state.personalTags || []).includes(tag));
  if (q) {
    const t = q.trim().toLowerCase();
    items = items.filter((x) => `${x.record.fa} ${x.record.en} ${x.record.officialId}`.toLowerCase().includes(t));
  }
  const sorted = [...items];
  switch (sort) {
    case "deadline": sorted.sort((a, b) => (a.record.daysLeft ?? 9999) - (b.record.daysLeft ?? 9999)); break;
    case "deadlineDesc": sorted.sort((a, b) => (b.record.daysLeft ?? -9999) - (a.record.daysLeft ?? -9999)); break;
    case "title": sorted.sort((a, b) => String(a.record.fa).localeCompare(String(b.record.fa), "fa")); break;
    case "updated": sorted.sort((a, b) => String(b.state.updatedAt || "").localeCompare(String(a.state.updatedAt || ""))); break;
    default: sorted.sort((a, b) => String(b.state.savedAt || "").localeCompare(String(a.state.savedAt || "")));
  }
  return sorted;
}
export function toggleSave(id) {
  const key = String(id);
  return mutate((p) => {
    if (p.saved[key]?.isSaved) {
      p.saved[key].isSaved = false;
      touch(p.saved[key]);
      p.history.saved = [{ id: key, action: "unsave", at: todayISO() }, ...(p.history.saved || [])].slice(0, 30);
      return false;
    }
    const u = ensureEntry(p, key);
    u.isSaved = true;
    u.savedAt = todayISO();
    if (!u.personalStatus || u.personalStatus === "saved") u.personalStatus = "saved";
    touch(u);
    p.history.saved = [{ id: key, action: "save", at: todayISO() }, ...(p.history.saved || [])].slice(0, 30);
    return true;
  });
}
export function saveOpportunity(id, { folderId = "" } = {}) {
  const key = String(id);
  return mutate((p) => {
    const u = ensureEntry(p, key);
    u.isSaved = true;
    u.savedAt = u.savedAt || todayISO();
    if (folderId && !u.folderIds.includes(folderId)) u.folderIds.push(folderId);
    touch(u);
    return u;
  });
}
export function removeSavedOpportunity(id) {
  const key = String(id);
  return mutate((p) => {
    const u = p.saved[key];
    if (!u) return;
    u.isSaved = false;
    touch(u);
    // Keep the entry if it still holds notes, reminders or a status.
    if (!u.notes.length && !u.reminders.length && !u.isCompared && ["saved", ""].includes(u.personalStatus) && !u.internalDeadline && !u.nextAction) {
      delete p.saved[key];
    }
  });
}
export function bulkRemoveSaved(ids) {
  ids.forEach((id) => removeSavedOpportunity(id));
}
export function bulkMoveToFolder(ids, folderId) {
  mutate((p) => {
    for (const id of ids) {
      const u = ensureEntry(p, String(id));
      u.isSaved = true;
      if (folderId && !u.folderIds.includes(folderId)) u.folderIds.push(folderId);
      touch(u);
    }
  });
}
export function setPersonalTag(id, tag) {
  const key = String(id);
  return mutate((p) => {
    const u = ensureEntry(p, key);
    const t = String(tag || "").trim().slice(0, 40);
    if (t && !u.personalTags.includes(t)) u.personalTags.push(t);
    else if (!t) u.personalTags = [];
    touch(u);
    return u.personalTags;
  });
}
export function setPersonalStatus(id, status) {
  const key = String(id);
  return mutate((p) => {
    const u = ensureEntry(p, key);
    u.personalStatus = status;
    touch(u);
  });
}
export function setNextAction(id, text) {
  const key = String(id);
  return mutate((p) => {
    const u = ensureEntry(p, key);
    u.nextAction = String(text || "").slice(0, 300);
    touch(u);
  });
}
export function setInternalDeadline(id, date) {
  const key = String(id);
  return mutate((p) => {
    const u = ensureEntry(p, key);
    u.internalDeadline = date || "";
    touch(u);
  });
}
export function setReportedSubmission(id, date) {
  const key = String(id);
  return mutate((p) => {
    const u = ensureEntry(p, key);
    u.userReportedSubmissionDate = date || todayISO();
    if (u.personalStatus === "ready_to_submit" || u.personalStatus === "preparing") u.personalStatus = "submitted";
    touch(u);
  });
}
export function setReportedOutcome(id, outcome) {
  const key = String(id);
  return mutate((p) => {
    const u = ensureEntry(p, key);
    u.userReportedOutcome = outcome;
    if (outcome === "accepted") u.personalStatus = "accepted";
    else if (outcome === "rejected") u.personalStatus = "rejected";
    else if (outcome === "outcome_received") u.personalStatus = "outcome_received";
    touch(u);
  });
}

// ---- Folders --------------------------------------------------------------
export function listFolders() {
  return P().folders || [];
}
export function createFolder({ name, color = "teal", icon = "folder", description = "" }) {
  const clean = String(name || "").trim().slice(0, 60);
  if (!clean) throw new Error("folder-name-required");
  return mutate((p) => {
    if (p.folders.some((f) => f.name.toLowerCase() === clean.toLowerCase())) throw new Error("folder-duplicate");
    const folder = { id: nextId(p, "folder"), name: clean, color, icon, description: String(description || "").slice(0, 300), createdAt: todayISO(), updatedAt: todayISO() };
    p.folders.push(folder);
    return folder;
  });
}
export function updateFolder(id, patch) {
  return mutate((p) => {
    const f = p.folders.find((x) => x.id === id);
    if (!f) return null;
    if (patch.name != null) {
      const clean = String(patch.name).trim().slice(0, 60);
      if (!clean) throw new Error("folder-name-required");
      if (p.folders.some((x) => x.id !== id && x.name.toLowerCase() === clean.toLowerCase())) throw new Error("folder-duplicate");
      f.name = clean;
    }
    if (patch.color != null) f.color = patch.color;
    if (patch.icon != null) f.icon = patch.icon;
    if (patch.description != null) f.description = String(patch.description).slice(0, 300);
    f.updatedAt = todayISO();
    return f;
  });
}
// Removing a folder never deletes opportunity records. By default items stay
// saved; with removeOpportunities=true they are removed from saved too.
export function deleteFolder(id, { removeOpportunities = false } = {}) {
  mutate((p) => {
    p.folders = p.folders.filter((f) => f.id !== id);
    for (const u of Object.values(p.saved)) {
      if ((u.folderIds || []).includes(id)) {
        u.folderIds = u.folderIds.filter((x) => x !== id);
        if (removeOpportunities && !u.notes.length && !u.reminders.length) u.isSaved = false;
        touch(u);
      }
    }
  });
}
export function addToFolder(oppId, folderId) {
  const key = String(oppId);
  return mutate((p) => {
    if (!p.folders.some((f) => f.id === folderId)) return false;
    const u = ensureEntry(p, key);
    u.isSaved = true;
    u.savedAt = u.savedAt || todayISO();
    if (!u.folderIds.includes(folderId)) u.folderIds.push(folderId);
    touch(u);
    return true;
  });
}
export function removeFromFolder(oppId, folderId) {
  const key = String(oppId);
  return mutate((p) => {
    const u = p.saved[key];
    if (!u) return;
    u.folderIds = (u.folderIds || []).filter((x) => x !== folderId);
    touch(u);
  });
}

// ---- Notes ----------------------------------------------------------------
export function listNotes(oppId) {
  return P().saved[String(oppId)]?.notes || [];
}
export function addNote(oppId, { title = "", text, tags = [], importance = "normal", nextAction = "" }) {
  const clean = String(text || "").trim().slice(0, LIMITS.notesMax);
  if (!clean) throw new Error("note-text-required");
  const key = String(oppId);
  return mutate((p) => {
    const u = ensureEntry(p, key);
    const note = {
      id: nextId(p, "note"),
      title: String(title || "").trim().slice(0, 120),
      text: clean,
      tags: (Array.isArray(tags) ? tags : String(tags).split(",")).map((t) => String(t).trim()).filter(Boolean).slice(0, 8),
      importance,
      nextAction: String(nextAction || "").trim().slice(0, 200),
      createdAt: todayISO(),
      updatedAt: todayISO(),
    };
    u.notes.push(note);
    if (!u.isSaved) u.isSaved = true;
    touch(u);
    return note;
  });
}
export function updateNote(oppId, noteId, patch) {
  const key = String(oppId);
  return mutate((p) => {
    const u = p.saved[key];
    const n = u?.notes.find((x) => x.id === noteId);
    if (!n) return null;
    if (patch.title != null) n.title = String(patch.title).trim().slice(0, 120);
    if (patch.text != null) {
      const clean = String(patch.text).trim().slice(0, LIMITS.notesMax);
      if (!clean) throw new Error("note-text-required");
      n.text = clean;
    }
    if (patch.tags != null) n.tags = (Array.isArray(patch.tags) ? patch.tags : String(patch.tags).split(",")).map((t) => String(t).trim()).filter(Boolean).slice(0, 8);
    if (patch.importance != null) n.importance = patch.importance;
    if (patch.nextAction != null) n.nextAction = String(patch.nextAction).trim().slice(0, 200);
    n.updatedAt = todayISO();
    touch(u);
    return n;
  });
}
export function deleteNote(oppId, noteId) {
  const key = String(oppId);
  return mutate((p) => {
    const u = p.saved[key];
    if (!u) return;
    u.notes = u.notes.filter((x) => x.id !== noteId);
    touch(u);
  });
}
export function searchNotes(q) {
  const t = String(q || "").trim().toLowerCase();
  const out = [];
  for (const [oppId, u] of Object.entries(P().saved)) {
    for (const n of u.notes || []) {
      if (!t || `${n.title} ${n.text} ${n.tags.join(" ")} ${n.nextAction}`.toLowerCase().includes(t)) {
        out.push({ oppId, note: n, record: opportunityById[oppId] });
      }
    }
  }
  return out;
}

// ---- Document checklist ---------------------------------------------------
export function toggleDocument(oppId, docId) {
  const key = String(oppId);
  return mutate((p) => {
    const u = ensureEntry(p, key);
    u.documentChecklist = u.documentChecklist || {};
    u.documentChecklist[docId] = !u.documentChecklist[docId];
    touch(u);
    return u.documentChecklist[docId];
  });
}
export function getDocumentChecklist(oppId) {
  return P().saved[String(oppId)]?.documentChecklist || {};
}

// ---- Compare --------------------------------------------------------------
export function listCompare() {
  return (P().compare || []).map((id) => opportunityById[id]).filter(Boolean);
}
export function toggleCompare(id) {
  const key = String(id);
  return mutate((p) => {
    p.compare = p.compare || [];
    if (p.compare.includes(key)) {
      p.compare = p.compare.filter((x) => x !== key);
      if (p.saved[key]) p.saved[key].isCompared = false;
      return { added: false, full: false };
    }
    if (p.compare.length >= LIMITS.compareMax) return { added: false, full: true };
    p.compare.push(key);
    if (p.saved[key]) p.saved[key].isCompared = true;
    p.history.compares = [{ ids: [...p.compare], at: todayISO() }, ...(p.history.compares || [])].slice(0, 20);
    return { added: true, full: false };
  });
}
export function removeCompare(id) {
  const key = String(id);
  return mutate((p) => {
    p.compare = (p.compare || []).filter((x) => x !== key);
    if (p.saved[key]) p.saved[key].isCompared = false;
  });
}
export function clearCompare() {
  return mutate((p) => {
    p.compare = [];
    for (const u of Object.values(p.saved)) u.isCompared = false;
  });
}
export function moveCompare(id, dir) {
  return mutate((p) => {
    const arr = p.compare || [];
    const i = arr.indexOf(String(id));
    const j = i + dir;
    if (i < 0 || j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
  });
}

// ---- Saved searches & alerts ---------------------------------------------
export function listSavedSearches() {
  return P().savedSearches || [];
}
export function createSavedSearch({ name, description = "", query = {}, alert = null, active = true, lang = "fa" }) {
  const clean = String(name || "").trim().slice(0, 80);
  if (!clean) throw new Error("search-name-required");
  return mutate((p) => {
    const item = {
      id: nextId(p, "search"),
      name: clean,
      description: String(description || "").slice(0, 300),
      query: { ...query },
      collection: query.collection || "all",
      sort: query.sort || "relevance",
      lang,
      scope: query.scope || "",
      createdAt: todayISO(),
      updatedAt: todayISO(),
      lastRunAt: "",
      lastResultCount: null,
      lastResultIds: [],
      alert: alert || { enabled: true, events: ["new", "deadline", "extension"], cadence: "daily", channels: ["inapp"], language: lang },
      active: !!active,
    };
    p.savedSearches.push(item);
    return item;
  });
}
export function updateSavedSearch(id, patch) {
  return mutate((p) => {
    const s = p.savedSearches.find((x) => x.id === id);
    if (!s) return null;
    if (patch.name != null) {
      const clean = String(patch.name).trim().slice(0, 80);
      if (!clean) throw new Error("search-name-required");
      s.name = clean;
    }
    if (patch.description != null) s.description = String(patch.description).slice(0, 300);
    if (patch.alert != null) s.alert = { ...s.alert, ...patch.alert };
    if (patch.active != null) s.active = !!patch.active;
    s.updatedAt = todayISO();
    return s;
  });
}
export function deleteSavedSearch(id) {
  mutate((p) => {
    p.savedSearches = p.savedSearches.filter((x) => x.id !== id);
  });
}
export function duplicateSavedSearch(id) {
  return mutate((p) => {
    const s = p.savedSearches.find((x) => x.id === id);
    if (!s) return null;
    const copy = { ...JSON.parse(JSON.stringify(s)), id: nextId(p, "search"), name: `${s.name} (copy)`, createdAt: todayISO(), updatedAt: todayISO(), lastRunAt: "", lastResultCount: null, lastResultIds: [] };
    p.savedSearches.push(copy);
    return copy;
  });
}
export function runSavedSearch(id, ctx = {}) {
  return mutate((p) => {
    const s = p.savedSearches.find((x) => x.id === id);
    if (!s) return null;
    const result = searchOpportunities(s.query || {}, { lang: ctx.lang || "fa", personal: p, tasks: p.tasks, eligibility: p.eligibility });
    const ids = result.items.map((r) => r.id);
    const prev = s.lastResultIds || [];
    const newIds = s.lastRunAt ? ids.filter((x) => !prev.includes(x)) : [];
    s.lastRunAt = todayISO();
    s.lastResultCount = result.total;
    s.lastResultIds = ids;
    return { search: s, result, newIds };
  });
}

// ---- Notifications --------------------------------------------------------
export function listNotifications(filter = "all") {
  let list = [...(P().notifications || [])].sort((a, b) => String(b.at || "").localeCompare(String(a.at || "")));
  if (filter === "unread") list = list.filter((n) => !n.read);
  else if (["new", "extension", "change", "cancel", "reminder", "suggestion"].includes(filter)) list = list.filter((n) => n.type === filter);
  return list;
}
export function unreadCount() {
  return (P().notifications || []).filter((n) => !n.read).length;
}
export function pushNotification({ dedupeKey, type, title, body = "", opportunityId = "", searchId = "", oldValue = null, newValue = null, link = "", important = false, demo = true }) {
  return mutate((p) => {
    p.notifications = p.notifications || [];
    if (dedupeKey && p.notifications.some((n) => n.dedupeKey === dedupeKey)) return null;
    const n = {
      id: nextId(p, "notif"),
      dedupeKey: dedupeKey || "",
      type,
      title,
      body,
      opportunityId: String(opportunityId || ""),
      searchId: searchId || "",
      at: new Date().toISOString(),
      date: todayISO(),
      read: false,
      important,
      oldValue,
      newValue,
      link,
      demo,
    };
    p.notifications.unshift(n);
    p.notifications = p.notifications.slice(0, 200);
    return n;
  });
}
export function markNotificationRead(id, read = true) {
  mutate((p) => {
    const n = p.notifications.find((x) => x.id === id);
    if (n) n.read = read;
  });
}
export function markAllNotificationsRead() {
  mutate((p) => {
    for (const n of p.notifications) n.read = true;
  });
}
export function deleteNotification(id) {
  mutate((p) => {
    p.notifications = p.notifications.filter((n) => n.id !== id);
  });
}
export function clearReadNotifications() {
  mutate((p) => {
    p.notifications = p.notifications.filter((n) => !n.read);
  });
}
// Generate notifications for a saved search based on current results.
export function checkSavedSearchAlerts(id, lang = "fa") {
  const s = P().savedSearches.find((x) => x.id === id);
  if (!s || !s.active || !s.alert?.enabled) return [];
  const run = runSavedSearch(id, { lang });
  const created = [];
  if (!run) return created;
  for (const rid of run.newIds) {
    const rec = opportunityById[rid];
    if (!rec) continue;
    const n = pushNotification({
      dedupeKey: `${rid}:new:v1`,
      type: "new",
      title: { fa: `فرصت جدید برای دیده‌بان «${s.name}»`, en: `New opportunity for watchlist “${s.name}”` },
      body: { fa: rec.fa, en: rec.en },
      opportunityId: rid,
      searchId: s.id,
      link: `opportunity/${rid}/${rec.slug}`,
    });
    if (n) created.push(n);
  }
  return created;
}
// Event dedupe: same opportunity + event + version only creates one notification (TEST-25/44).
export function createEventNotification(oppId, eventType, { version = "v1", oldValue = null, newValue = null, searchId = "" } = {}) {
  const rec = opportunityById[String(oppId)];
  if (!rec) return null;
  const labels = {
    extension: { fa: "تمدید مهلت", en: "Deadline extended" },
    deadline_change: { fa: "تغییر مهلت", en: "Deadline changed" },
    amount_change: { fa: "تغییر مبلغ", en: "Funding changed" },
    cancellation: { fa: "لغو فراخوان", en: "Call cancelled" },
    eligibility_change: { fa: "تغییر شرایط متقاضی", en: "Eligibility changed" },
    documents_change: { fa: "تغییر مدارک", en: "Documents changed" },
    suspension: { fa: "تعلیق فراخوان", en: "Call suspended" },
    reopening: { fa: "بازگشایی فراخوان", en: "Call reopened" },
    new_round: { fa: "دور جدید", en: "New round" },
    reminder: { fa: "یادآوری", en: "Reminder" },
  };
  const label = labels[eventType] || { fa: eventType, en: eventType };
  return pushNotification({
    dedupeKey: `${oppId}:${eventType}:${version}`,
    type: eventType === "extension" || eventType === "deadline_change" || eventType === "amount_change" || eventType === "eligibility_change" || eventType === "documents_change" ? "change" : eventType === "cancellation" || eventType === "suspension" ? "cancel" : eventType === "reminder" ? "reminder" : "new",
    title: { fa: `${label.fa}: ${rec.fa}`, en: `${label.en}: ${rec.en}` },
    body: { fa: "رویداد نمونه برای آزمون مرکز اعلان‌ها.", en: "Sample event for testing the notification center." },
    opportunityId: oppId,
    searchId,
    oldValue,
    newValue,
    link: `opportunity/${oppId}/${rec.slug}`,
    important: eventType === "cancellation" || eventType === "extension",
  });
}

// ---- Tasks / planner ------------------------------------------------------
export function listTasks() {
  return [...(P().tasks || [])];
}
export function createTask({ opportunityId = "", title, description = "", priority = "normal", status = "todo", dueDate = "", reminderDate = "", notes = "" }) {
  const clean = String(title || "").trim().slice(0, 200);
  if (!clean) throw new Error("task-title-required");
  if (dueDate && reminderDate && reminderDate > dueDate) throw new Error("reminder-after-due");
  return mutate((p) => {
    const task = {
      id: nextId(p, "task"),
      opportunityId: String(opportunityId || ""),
      title: clean,
      description: String(description || "").slice(0, 1000),
      priority,
      status,
      dueDate,
      reminderDate,
      createdAt: todayISO(),
      updatedAt: todayISO(),
      completedAt: status === "done" ? todayISO() : "",
      notes: String(notes || "").slice(0, 1000),
    };
    p.tasks.push(task);
    // If the task is linked to an opportunity, keep personalStatus in sync only for explicit statuses.
    return task;
  });
}
export function updateTask(id, patch) {
  return mutate((p) => {
    const t = p.tasks.find((x) => x.id === id);
    if (!t) return null;
    const next = { ...t, ...patch };
    if (patch.dueDate != null && patch.reminderDate == null && t.reminderDate && t.reminderDate > patch.dueDate) throw new Error("reminder-after-due");
    if (patch.title != null) {
      const clean = String(patch.title).trim().slice(0, 200);
      if (!clean) throw new Error("task-title-required");
      t.title = clean;
    }
    for (const k of ["description", "priority", "status", "dueDate", "reminderDate", "notes", "opportunityId"]) {
      if (patch[k] != null) t[k] = patch[k];
    }
    if (t.status === "done" && !t.completedAt) t.completedAt = todayISO();
    if (t.status !== "done") t.completedAt = "";
    if (next.reminderDate && next.dueDate && next.reminderDate > next.dueDate) throw new Error("reminder-after-due");
    t.updatedAt = todayISO();
    return t;
  });
}
export function deleteTask(id) {
  mutate((p) => {
    p.tasks = p.tasks.filter((t) => t.id !== id);
  });
}
export function toggleTaskDone(id) {
  const t = P().tasks.find((x) => x.id === id);
  if (t) updateTask(id, { status: t.status === "done" ? "todo" : "done" });
}

// ---- Reminders ------------------------------------------------------------
export function listReminders() {
  return [...(P().reminders || [])];
}
export function createReminder({ opportunityId = "", taskId = "", title = "", mode = "relative", daysBefore = 3, date = "", time = "", timezone = "", enabled = true, note = "" }) {
  if (mode === "absolute" && !date) throw new Error("reminder-date-required");
  return mutate((p) => {
    const rem = {
      id: nextId(p, "rem"),
      opportunityId: String(opportunityId || ""),
      taskId: String(taskId || ""),
      title: String(title || "").slice(0, 200),
      mode,
      daysBefore: Number(daysBefore) || 0,
      date: date || "",
      time: time || "",
      timezone: timezone || "",
      enabled: !!enabled,
      note: String(note || "").slice(0, 300),
      createdAt: todayISO(),
      updatedAt: todayISO(),
    };
    p.reminders.push(rem);
    return rem;
  });
}
export function updateReminder(id, patch) {
  return mutate((p) => {
    const r = p.reminders.find((x) => x.id === id);
    if (!r) return null;
    Object.assign(r, patch);
    if (r.mode === "absolute" && !r.date) throw new Error("reminder-date-required");
    r.updatedAt = todayISO();
    return r;
  });
}
export function deleteReminder(id) {
  mutate((p) => {
    p.reminders = p.reminders.filter((r) => r.id !== id);
  });
}
export function toggleReminder(id) {
  const r = P().reminders.find((x) => x.id === id);
  if (r) updateReminder(id, { enabled: !r.enabled });
}

// ---- Profile, preferences, follows, history -------------------------------
export function updateProfile(patch) {
  return mutate((p) => {
    p.profile = { ...p.profile, ...patch, updatedAt: todayISO() };
    if (!p.profile.createdAt) p.profile.createdAt = todayISO();
    return p.profile;
  });
}
export function setPref(key, value) {
  return mutate((_p, prefs) => {
    prefs[key] = value;
  });
}
export function toggleFollow(type, id) {
  return mutate((p) => {
    const arr = p.follows[type] || [];
    const i = arr.indexOf(id);
    if (i >= 0) arr.splice(i, 1);
    else arr.push(id);
    p.follows[type] = arr;
    return arr.includes(id);
  });
}
export function isFollowing(type, id) {
  return (P().follows?.[type] || []).includes(id);
}
export function recordView(id) {
  mutate((p) => {
    p.history = p.history || { views: [], searches: [], orgs: [], compares: [] };
    if (p.history.views === undefined) p.history.views = [];
    p.history.views = [{ id: String(id), at: new Date().toISOString() }, ...p.history.views.filter((v) => v.id !== String(id))].slice(0, 50);
    const u = p.saved[String(id)];
    if (u) {
      u.viewedAt = u.viewedAt || new Date().toISOString();
      u.lastViewedAt = new Date().toISOString();
    }
  });
}
export function recordSearch(q, lang = "fa") {
  const clean = String(q || "").trim().slice(0, 250);
  if (!clean) return;
  mutate((p, prefs) => {
    if (prefs.historyEnabled === false) return;
    p.history = p.history || {};
    p.history.searches = [{ q: clean, lang, at: new Date().toISOString() }, ...(p.history.searches || []).filter((x) => x.q !== clean)].slice(0, 20);
  });
}
export function recordOrgView(id) {
  mutate((p) => {
    p.history.orgs = [{ id: String(id), at: new Date().toISOString() }, ...(p.history.orgs || []).filter((x) => x.id !== String(id))].slice(0, 30);
  });
}
export function clearHistory(kind = "all") {
  mutate((p) => {
    if (kind === "all") p.history = { views: [], searches: [], orgs: [], compares: [] };
    else p.history[kind] = [];
  });
}
export function removeHistoryItem(kind, index) {
  mutate((p) => {
    if (Array.isArray(p.history[kind])) p.history[kind].splice(index, 1);
  });
}

// ---- Eligibility saved results --------------------------------------------
export function saveEligibilityResult(id, result, input) {
  mutate((p) => {
    p.eligibility = p.eligibility || {};
    p.eligibility[String(id)] = { verdict: result.verdict, checkedAt: result.checkedAt, input: { ...input } };
  });
}
export function getEligibilityResult(id) {
  return P().eligibility?.[String(id)] || null;
}

// ---- Reports, corrections, suggestions, contact ----------------------------
function trackingId(prefix) {
  const d = todayISO().replaceAll("-", "");
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefix}-${d}-${rand}`;
}
export function addReport(data) {
  const tracking = trackingId("RPT");
  const item = { id: tracking, createdAt: new Date().toISOString(), status: "recorded-local", ...data };
  mutate((p) => {
    p.reports.unshift(item);
    p.reports = p.reports.slice(0, 100);
  });
  return item;
}
export function deleteReport(id) {
  mutate((p) => {
    p.reports = p.reports.filter((r) => r.id !== id);
  });
}
export function listReports() {
  return P().reports || [];
}
export function addCorrection(data) {
  const tracking = trackingId("COR");
  const item = { id: tracking, createdAt: new Date().toISOString(), status: "recorded-local", ...data };
  mutate((p) => {
    p.corrections.unshift(item);
  });
  return item;
}
export function listCorrections() {
  return P().corrections || [];
}
export function addSuggestion(data) {
  const tracking = trackingId("SUG");
  const item = { id: tracking, createdAt: new Date().toISOString(), status: "stored-locally-demo", ...data };
  mutate((p) => {
    p.suggestions.unshift(item);
    p.suggestions = p.suggestions.slice(0, LIMITS.suggestionsMax);
  });
  return item;
}
export function deleteSuggestion(id) {
  mutate((p) => {
    p.suggestions = p.suggestions.filter((s) => s.id !== id);
  });
}
export function listSuggestions() {
  return P().suggestions || [];
}
export function addContactMessage(data) {
  const tracking = trackingId("MSG");
  const item = { id: tracking, createdAt: new Date().toISOString(), status: "recorded-local", ...data };
  mutate((p) => {
    p.contact.unshift(item);
  });
  return item;
}
export function listContactMessages() {
  return P().contact || [];
}

// ---- Drafts ---------------------------------------------------------------
export function saveDraft(key, data) {
  mutate((p) => {
    p.drafts = p.drafts || {};
    p.drafts[key] = { ...data, savedAt: new Date().toISOString() };
  });
}
export function getDraft(key) {
  return P().drafts?.[key] || null;
}
export function clearDraft(key) {
  mutate((p) => {
    if (p.drafts) delete p.drafts[key];
  });
}

// ---- Recommendation feedback ---------------------------------------------
export function addRecommendationFeedback(opportunityId, action, reason = "") {
  mutate((p) => {
    p.recommendationFeedback.unshift({ opportunityId: String(opportunityId), action, reason, at: new Date().toISOString() });
    p.recommendationFeedback = p.recommendationFeedback.slice(0, 100);
  });
}

// ---- Demo session (no real auth, never stores passwords) ------------------
export function startDemoSession({ name = "Demo Researcher" } = {}) {
  const user = { id: "demo-user", name, email: "demo@example.org", demo: true, startedAt: new Date().toISOString() };
  mutate((p) => {
    p.demoUser = user;
  });
  if (!P().profile.displayName) updateProfile({ displayName: name });
  return user;
}
export function endDemoSession() {
  mutate((p) => {
    p.demoUser = null;
  });
}

// ---- Export / delete personal data ---------------------------------------
export function exportUserData() {
  const s = getState();
  return {
    app: "PajouhNama",
    version: 2,
    exportedAt: new Date().toISOString(),
    prefs: s.prefs,
    personal: s.personal,
    notes: "Personal data stored only in this browser. No server copy exists.",
  };
}
export function deleteAllPersonalData() {
  resetState();
}
export function removeHistoryOnly() {
  mutate((p) => {
    p.history = { views: [], searches: [], orgs: [], compares: [] };
  });
}
export function storageStatus() {
  return { available: storageInfo.available, reason: storageInfo.reason, memoryFallback: !storageInfo.available };
}

export const personalService = {
  isSaved, toggleSave, saveOpportunity, removeSavedOpportunity, listSaved,
  listFolders, createFolder, updateFolder, deleteFolder, addToFolder, removeFromFolder,
  listNotes, addNote, updateNote, deleteNote, toggleDocument, getDocumentChecklist,
  listCompare, toggleCompare, removeCompare, clearCompare, moveCompare,
  listSavedSearches, createSavedSearch, updateSavedSearch, deleteSavedSearch, duplicateSavedSearch, runSavedSearch,
  listNotifications, pushNotification, markNotificationRead, markAllNotificationsRead, deleteNotification, clearReadNotifications, checkSavedSearchAlerts, createEventNotification,
  listTasks, createTask, updateTask, deleteTask, toggleTaskDone,
  listReminders, createReminder, updateReminder, deleteReminder, toggleReminder,
  updateProfile, setPref, toggleFollow, isFollowing, recordView, recordSearch, recordOrgView, clearHistory,
  addReport, listReports, addCorrection, listCorrections, addSuggestion, listSuggestions, addContactMessage,
  saveDraft, getDraft, clearDraft, exportUserData, deleteAllPersonalData, startDemoSession, endDemoSession,
};

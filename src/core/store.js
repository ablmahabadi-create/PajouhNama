// Storage adapter + central state store.
// - Versioned single blob under localStorage "pn2:state"
// - Memory fallback when localStorage is blocked or full
// - Migration from legacy "pn-*" keys (baseline app) without deleting them
import { STORAGE, LIMITS } from "../config.js";
import { todayISO } from "./date.js";

let memory = {};
export const storageInfo = { available: false, reason: "" };
try {
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(STORAGE.prefix + "probe", "1");
    localStorage.removeItem(STORAGE.prefix + "probe");
    storageInfo.available = true;
  } else storageInfo.reason = "unavailable";
} catch {
  storageInfo.available = false;
  storageInfo.reason = "blocked";
}

export const storage = {
  getRaw(key) {
    try {
      if (storageInfo.available) {
        const v = localStorage.getItem(key);
        if (v != null) {
          memory[key] = v;
          return v;
        }
      }
    } catch {
      /* ignore */
    }
    return Object.hasOwn(memory, key) ? memory[key] : null;
  },
  setRaw(key, value) {
    memory[key] = value;
    if (!storageInfo.available) return { ok: false, memory: true };
    try {
      localStorage.setItem(key, value);
      return { ok: true };
    } catch {
      return { ok: false, memory: true, quota: true };
    }
  },
  removeRaw(key) {
    delete memory[key];
    try {
      if (storageInfo.available) localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  },
  getJSON(key, fallback) {
    try {
      const raw = this.getRaw(key);
      if (raw == null) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  setJSON(key, value) {
    return this.setRaw(key, JSON.stringify(value));
  },
};

export function emptyProfile() {
  return {
    firstName: "",
    lastName: "",
    displayName: "",
    email: "",
    avatar: "",
    academicTitle: "",
    degree: "",
    careerStage: "",
    applicantType: "",
    organization: "",
    department: "",
    mainDisciplineId: "",
    subDisciplineIds: [],
    researchAreas: [],
    favoriteKeywords: [],
    blockedKeywords: [],
    articles: "",
    interestsText: "",
    residenceCountry: "",
    nationality: "",
    preferredCountries: [],
    executableCountries: [],
    languages: [],
    desiredRole: "",
    preferredSupportTypes: [],
    preferredOpportunityTypes: [],
    minFunding: "",
    preferredCurrency: "",
    internationalCollaboration: "",
    hostAccess: "",
    institutionalAction: "",
    calendar: "",
    timezone: "",
    interfaceLanguage: "",
    alertLanguage: "",
    recommendationsEnabled: true,
    createdAt: "",
    updatedAt: "",
  };
}

export function defaultState() {
  return {
    version: STORAGE.version,
    prefs: {
      lang: "fa",
      theme: "system",
      calendar: "jalali",
      timezone: "",
      pageSize: LIMITS.pageSize,
      view: "grid",
      historyEnabled: true,
      browserNotifications: false,
      expandSearch: false,
    },
    personal: {
      saved: {},
      folders: [],
      savedSearches: [],
      notifications: [],
      tasks: [],
      reminders: [],
      profile: emptyProfile(),
      history: { views: [], searches: [], orgs: [], compares: [] },
      reports: [],
      corrections: [],
      suggestions: [],
      contact: [],
      drafts: {},
      follows: { organizations: [], disciplines: [], countries: [] },
      recommendationFeedback: [],
      eligibility: {},
      compare: [],
      demoUser: null,
      seq: 1,
    },
  };
}

export function nextId(personal, prefix) {
  personal.seq = (personal.seq || 1) + 1;
  return `${prefix}-${Date.now().toString(36)}-${personal.seq}`;
}

function migrateLegacy(state) {
  const p = state.personal;
  // Language / view
  const en = storage.getJSON(STORAGE.legacyPrefix + "en", null);
  if (en === true) state.prefs.lang = "en";
  const list = storage.getJSON(STORAGE.legacyPrefix + "list", null);
  if (list === true) state.prefs.view = "list";
  // Saved ids
  const saved = storage.getJSON(STORAGE.legacyPrefix + "saved", null);
  if (Array.isArray(saved)) {
    for (const id of saved) {
      if (!p.saved[id]) {
        p.saved[id] = userOpportunityState(id, { savedAt: todayISO() });
      }
    }
  }
  // Notes
  const notes = storage.getJSON(STORAGE.legacyPrefix + "notes", null);
  if (notes && typeof notes === "object") {
    for (const [id, text] of Object.entries(notes)) {
      if (typeof text !== "string" || !text.trim()) continue;
      const u = (p.saved[id] ||= userOpportunityState(id, { savedAt: todayISO() }));
      u.notes.push({
        id: `note-legacy-${id}`,
        title: "",
        text,
        tags: [],
        importance: "normal",
        nextAction: "",
        createdAt: todayISO(),
        updatedAt: todayISO(),
      });
    }
  }
  // Planner -> tasks
  const plans = storage.getJSON(STORAGE.legacyPrefix + "plans", null);
  if (plans && typeof plans === "object") {
    for (const [id, plan] of Object.entries(plans)) {
      if (!plan) continue;
      p.tasks.push({
        id: `task-legacy-${id}`,
        opportunityId: String(id),
        title: plan.task || "Next step",
        description: "",
        priority: "normal",
        status: "todo",
        dueDate: plan.date || "",
        reminderDate: "",
        createdAt: todayISO(),
        updatedAt: todayISO(),
        completedAt: "",
        notes: "",
      });
    }
  }
  // Saved searches / watches
  const watches = storage.getJSON(STORAGE.legacyPrefix + "watches", null);
  if (Array.isArray(watches)) {
    for (const w of watches) {
      if (!w) continue;
      p.savedSearches.push({
        id: `search-legacy-${p.savedSearches.length + 1}`,
        name: w.name || w.q || "Saved search",
        description: "",
        query: {
          q: w.q || "",
          country: w.country || "",
          field: w.field || "",
          type: w.type || "",
          bank: w.bank || "any",
          sort: w.sort || "",
          extra: w.extra || {},
        },
        collection: w.bank || "any",
        sort: w.sort || "relevance",
        lang: w.lang || "fa",
        scope: "",
        createdAt: todayISO(),
        updatedAt: todayISO(),
        lastRunAt: "",
        lastResultCount: null,
        lastResultIds: [],
        alert: { enabled: false, events: [], cadence: "daily", channels: ["inapp"], language: "fa" },
        active: true,
      });
    }
  }
  // Profile
  const profile = storage.getJSON(STORAGE.legacyPrefix + "profile", null);
  if (profile && typeof profile === "object") {
    if (profile.name) p.profile.displayName = String(profile.name).slice(0, 200);
    if (profile.field != null && profile.field !== "") p.profile.mainDisciplineId = String(profile.field);
  }
  // Recent views
  const recent = storage.getJSON(STORAGE.legacyPrefix + "recent", null);
  if (Array.isArray(recent)) {
    p.history.views = recent.slice(0, 30).map((id) => ({ id: String(id), at: todayISO() }));
  }
  return state;
}

function loadState() {
  const base = defaultState();
  let raw = null;
  try {
    raw = storage.getRaw(STORAGE.prefix + "state");
  } catch {
    raw = null;
  }
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && parsed.prefs && parsed.personal) {
        const merged = {
          ...base,
          ...parsed,
          prefs: { ...base.prefs, ...(parsed.prefs || {}) },
          personal: {
            ...base.personal,
            ...(parsed.personal || {}),
            profile: { ...emptyProfile(), ...(parsed.personal?.profile || {}) },
            history: { ...base.personal.history, ...(parsed.personal?.history || {}) },
            follows: { ...base.personal.follows, ...(parsed.personal?.follows || {}) },
          },
        };
        merged.version = STORAGE.version;
        return merged;
      }
    } catch {
      storage.setRaw(STORAGE.prefix + "state:corrupt", raw);
    }
  }
  const migrated = migrateLegacy(base);
  const res = storage.setJSON(STORAGE.prefix + "state", migrated);
  if (!res.ok && res.quota) storageInfo.reason = "quota";
  return migrated;
}

let state = loadState();
const listeners = new Set();

export function getState() {
  return state;
}

export function update(mutator, { persist = true, silent = false } = {}) {
  mutator(state);
  if (persist) saveState();
  if (!silent) listeners.forEach((fn) => fn(state));
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function emit() {
  listeners.forEach((fn) => fn(state));
}

export function saveState() {
  const res = storage.setJSON(STORAGE.prefix + "state", state);
  if (!res.ok) storageInfo.reason = res.quota ? "quota" : "unavailable";
  return res;
}

export function resetState() {
  state = defaultState();
  saveState();
  emit();
}

export function userOpportunityState(id, init = {}) {
  return {
    opportunityId: String(id),
    isSaved: true,
    folderIds: [],
    isCompared: false,
    personalStatus: "saved",
    notes: [],
    nextAction: "",
    internalDeadline: "",
    reminders: [],
    documentChecklist: {},
    viewedAt: "",
    lastViewedAt: "",
    savedAt: init.savedAt || todayISO(),
    updatedAt: init.savedAt || todayISO(),
    userReportedSubmissionDate: "",
    userReportedOutcome: "",
    personalTags: [],
    ...init,
  };
}

"use client";

import * as React from "react";
import type {
  AppNotification,
  HistoryEntry,
  Locale,
  PlannerTask,
  SavedSearch,
  SearchFilters,
  WorkspaceFolder,
  WorkspaceNote,
  WorkspaceProfile,
  WorkspaceState,
} from "@/domain/types";

type UnknownRecord = Record<string, unknown>;

export type SavedSearchInput = Omit<SavedSearch, "id" | "createdAt" | "updatedAt" | "lastResultCount">;

interface WorkspaceContextValue extends WorkspaceState {
  ready: boolean;
  locale: Locale;
  toggleSaved: (id: string) => void;
  toggleCompare: (id: string) => void;
  addTask: (task: Partial<PlannerTask> & Pick<PlannerTask, "opportunityId" | "title">) => void;
  updateTask: (id: string, patch: Partial<PlannerTask>) => void;
  deleteTask: (id: string) => void;
  setTheme: (theme: WorkspaceState["theme"]) => void;
  updateProfile: (patch: Partial<WorkspaceProfile>) => void;
  createFolder: (input: { name: string; description?: string }) => string;
  updateFolder: (id: string, patch: Partial<Pick<WorkspaceFolder, "name" | "description">>) => void;
  deleteFolder: (id: string) => void;
  setFolderMembership: (opportunityId: string, folderIds: string[]) => void;
  addNote: (opportunityId: string, text: string) => void;
  updateNote: (id: string, text: string) => void;
  deleteNote: (id: string) => void;
  saveSearch: (input: SavedSearchInput) => void;
  updateSavedSearch: (id: string, patch: Partial<Pick<SavedSearch, "name">>) => void;
  deleteSavedSearch: (id: string) => void;
  markSavedSearchRun: (id: string, count: number) => void;
  toggleWatch: (opportunityId: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;
  pushNotification: (input: { type: string; title: string; body?: string; opportunityId?: string; important?: boolean }) => void;
  recordView: (opportunityId: string) => void;
  clearHistory: () => void;
  toggleDocumentChecklist: (opportunityId: string, documentId: string) => void;
  exportData: () => void;
  clearData: () => void;
}

const WorkspaceContext = React.createContext<WorkspaceContextValue | null>(null);

const defaultProfile: WorkspaceProfile = {
  displayName: "",
  email: "",
  researchAreas: [],
  mainDisciplineId: "",
  preferredCountries: [],
  languages: [],
};

const defaultState: WorkspaceState = {
  saved: [],
  compare: [],
  tasks: [],
  profile: defaultProfile,
  theme: "system",
  folders: [],
  folderMembership: {},
  notes: [],
  savedSearches: [],
  watchlist: [],
  notifications: [],
  history: [],
  documentChecklist: {},
};

function record(value: unknown): UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as UnknownRecord)
    : {};
}

function text(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function stringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.map(String).filter(Boolean) : [];
}

function parseJSON(value: string | null): unknown {
  if (!value) return null;
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return null;
  }
}

function isoNow(): string {
  return new Date().toISOString();
}

function makeId(prefix: string): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeTask(value: unknown, index: number): PlannerTask {
  const item = record(value);
  const now = isoNow();
  return {
    id: text(item.id, `task-${index + 1}`),
    opportunityId: text(item.opportunityId),
    title: text(item.title, "Task"),
    description: text(item.description),
    priority: (["low", "normal", "high", "urgent"].includes(text(item.priority))
      ? text(item.priority)
      : "normal") as PlannerTask["priority"],
    status: (["todo", "in_progress", "done"].includes(text(item.status))
      ? text(item.status)
      : "todo") as PlannerTask["status"],
    dueDate: text(item.dueDate),
    reminderDate: text(item.reminderDate),
    createdAt: text(item.createdAt, now),
    updatedAt: text(item.updatedAt, now),
    completedAt: text(item.completedAt),
    notes: text(item.notes),
  };
}

function normalizeFolder(value: unknown, index: number): WorkspaceFolder {
  const item = record(value);
  return {
    id: text(item.id, `folder-${index + 1}`),
    name: text(item.name, `Folder ${index + 1}`),
    description: text(item.description),
    color: text(item.color, "teal"),
    createdAt: text(item.createdAt, isoNow()),
    updatedAt: text(item.updatedAt, isoNow()),
  };
}

function normalizeNote(value: unknown, opportunityId: string, index: number): WorkspaceNote {
  const item = record(value);
  return {
    id: text(item.id, `note-${index + 1}`),
    opportunityId: text(item.opportunityId, opportunityId),
    text: text(item.text),
    createdAt: text(item.createdAt, isoNow()),
    updatedAt: text(item.updatedAt, isoNow()),
  };
}

function normalizeSavedSearch(value: unknown, index: number): SavedSearch | null {
  const item = record(value);
  if (!item) return null;
  const query = record(item.query);
  const filters: SavedSearch["filters"] = {
    q: text(item.q, text(query.q)),
    collection: text(item.collection, text(query.bank, "all")) || "all",
    countries: stringArray(item.countries).length
      ? stringArray(item.countries)
      : stringArray(query.country).filter(Boolean),
    disciplines: stringArray(item.disciplines).length
      ? stringArray(item.disciplines)
      : stringArray(query.field).filter(Boolean),
    types: stringArray(item.types).length ? stringArray(item.types) : stringArray(query.type).filter(Boolean),
    sort: text(item.sort, text(query.sort, "relevance")) || "relevance",
    dueFrom: text(item.dueFrom),
    dueTo: text(item.dueTo),
    expand: item.expand === true,
  };
  return {
    id: text(item.id, `search-${index + 1}`),
    name: text(item.name, filters.q || `Search ${index + 1}`),
    q: filters.q,
    filters,
    createdAt: text(item.createdAt, isoNow()),
    updatedAt: text(item.updatedAt, isoNow()),
    lastResultCount: typeof item.lastResultCount === "number" ? item.lastResultCount : null,
  };
}

function normalizeNotification(value: unknown, index: number): AppNotification {
  const item = record(value);
  return {
    id: text(item.id, `notif-${index + 1}`),
    type: text(item.type, "info"),
    title: text(item.title, "Notification"),
    body: text(item.body),
    opportunityId: text(item.opportunityId),
    createdAt: text(item.at, text(item.createdAt, isoNow())),
    read: item.read === true,
    important: item.important === true,
  };
}

function readWorkspace(): WorkspaceState {
  const fallback: WorkspaceState = {
    ...defaultState,
    profile: { ...defaultProfile },
    folderMembership: {},
  };
  if (typeof window === "undefined") return fallback;
  try {
    const parsed = record(parseJSON(window.localStorage.getItem("pn2:state")));
    const personal = record(parsed.personal);
    const prefs = record(parsed.prefs);
    const savedMap = record(personal.saved);
    const savedIds = Array.isArray(personal.saved)
      ? stringArray(personal.saved)
      : Object.entries(savedMap)
          .filter(([, value]) => {
            const item = record(value);
            return item.isSaved !== false;
          })
          .map(([id]) => id);
    if (!savedIds.length) {
      const legacySaved = parseJSON(window.localStorage.getItem("pn-saved"));
      if (Array.isArray(legacySaved)) savedIds.push(...stringArray(legacySaved));
    }

    const folderMembership: Record<string, string[]> = {};
    const storedMembership = record(personal.folderMembership);
    for (const [opportunityId, value] of Object.entries(storedMembership)) {
      const folderIds = stringArray(value);
      if (folderIds.length) folderMembership[opportunityId] = folderIds;
    }
    const notes: WorkspaceNote[] = [];
    if (Array.isArray(personal.notes)) {
      personal.notes.forEach((value, index) => {
        const normalized = normalizeNote(value, "", index);
        if (normalized.text.trim() && normalized.opportunityId) notes.push(normalized);
      });
    }
    for (const [id, value] of Object.entries(savedMap)) {
      const item = record(value);
      const folderIds = stringArray(item.folderIds);
      if (folderIds.length && !folderMembership[id]) folderMembership[id] = folderIds;
      if (Array.isArray(item.notes)) {
        item.notes.forEach((note, index) => {
          const normalized = normalizeNote(note, id, index);
          if (normalized.text.trim() && !notes.some((entry) => entry.id === normalized.id)) notes.push(normalized);
        });
      }
    }

    let tasks = Array.isArray(personal.tasks) ? personal.tasks.map(normalizeTask) : [];
    if (!tasks.length) {
      const legacyPlans = record(parseJSON(window.localStorage.getItem("pn-plans")));
      tasks = Object.entries(legacyPlans).map(([opportunityId, value], index) => {
        const plan = record(value);
        return normalizeTask(
          {
            id: `legacy-plan-${index + 1}`,
            opportunityId,
            title: text(plan.task, "Legacy plan"),
            dueDate: text(plan.date),
          },
          index,
        );
      });
    }
    if (!notes.length) {
      const legacyNotes = record(parseJSON(window.localStorage.getItem("pn-notes")));
      notes.push(
        ...Object.entries(legacyNotes).map(([opportunityId, value], index) =>
          normalizeNote({ text: String(value || ""), opportunityId }, opportunityId, index),
        ),
      );
    }

    const profile = record(personal.profile);
    const theme = prefs.theme;
    const folders = Array.isArray(personal.folders) ? personal.folders.map(normalizeFolder) : [];
    const savedSearches = Array.isArray(personal.savedSearches)
      ? personal.savedSearches
          .map(normalizeSavedSearch)
          .filter((item): item is SavedSearch => item !== null)
      : [];
    if (!savedSearches.length) {
      const legacyWatches = parseJSON(window.localStorage.getItem("pn-watches"));
      if (Array.isArray(legacyWatches)) {
        legacyWatches.forEach((value, index) => {
          const normalized = normalizeSavedSearch(value, index);
          if (normalized) savedSearches.push(normalized);
        });
      }
    }
    const follows = record(personal.follows);
    const watchlist = Array.from(new Set(stringArray(follows.opportunities)));
    const historyViews = record(personal.history);
    const history: HistoryEntry[] = Array.isArray(historyViews.views)
      ? historyViews.views.map((value) => {
          const item = record(value);
          return { opportunityId: text(item.id), viewedAt: text(item.at, isoNow()) };
        }).filter((item) => item.opportunityId)
      : [];
    if (!history.length) {
      const legacyRecent = parseJSON(window.localStorage.getItem("pn-recent"));
      if (Array.isArray(legacyRecent)) {
        history.push(...stringArray(legacyRecent).map((opportunityId) => ({ opportunityId, viewedAt: isoNow() })));
      }
    }
    const notifications = Array.isArray(personal.notifications)
      ? personal.notifications.map(normalizeNotification)
      : [];
    const documentChecklist: Record<string, Record<string, boolean>> = {};
    const readChecklist = (value: unknown): Record<string, boolean> => {
      const result: Record<string, boolean> = {};
      for (const [documentId, done] of Object.entries(record(value))) {
        if (done === true) result[documentId] = true;
      }
      return result;
    };
    for (const [opportunityId, value] of Object.entries(record(personal.documentChecklist))) {
      const entries = readChecklist(value);
      if (Object.keys(entries).length) documentChecklist[opportunityId] = entries;
    }
    for (const [opportunityId, value] of Object.entries(savedMap)) {
      const entries = readChecklist(record(value).documentChecklist);
      if (Object.keys(entries).length && !documentChecklist[opportunityId]) {
        documentChecklist[opportunityId] = entries;
      }
    }

    return {
      saved: Array.from(new Set(savedIds)),
      compare: Array.from(new Set(stringArray(personal.compare))),
      tasks,
      profile: {
        displayName: text(profile.displayName) || text(profile.name),
        email: text(profile.email),
        researchAreas: stringArray(profile.researchAreas),
        mainDisciplineId: text(profile.mainDisciplineId),
        preferredCountries: stringArray(profile.preferredCountries),
        languages: stringArray(profile.languages),
      },
      theme: theme === "light" || theme === "dark" ? theme : "system",
      folders,
      folderMembership,
      notes,
      savedSearches,
      watchlist,
      notifications,
      history,
      documentChecklist,
    };
  } catch {
    return fallback;
  }
}

function applyTheme(theme: WorkspaceState["theme"]): void {
  if (typeof document === "undefined") return;
  const prefersDark =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  const dark = theme === "dark" || (theme === "system" && prefersDark);
  const root = document.documentElement;
  const target = dark ? "dark" : "light";
  // Skip writes that would not change anything, so the initial hydration on
  // static pages is not interrupted by attribute changes.
  if (root.dataset.theme !== target) root.dataset.theme = target;
  if (dark) {
    if (root.style.colorScheme !== "dark") root.style.colorScheme = "dark";
  } else if (root.style.colorScheme && root.style.colorScheme !== "light") {
    root.style.colorScheme = "light";
  }
}

function persistWorkspace(state: WorkspaceState, locale: Locale): void {
  if (typeof window === "undefined") return;
  try {
    const existing = record(parseJSON(window.localStorage.getItem("pn2:state")));
    const personal = record(existing.personal);
    const prefs = record(existing.prefs);
    const previousSaved = record(personal.saved);
    const saved: Record<string, unknown> = Object.fromEntries(
      state.saved.map((id) => {
        const previous = record(previousSaved[id]);
        return [
          id,
          {
            ...previous,
            opportunityId: id,
            isSaved: true,
            folderIds: state.folderMembership[id] || [],
            notes: state.notes.filter((note) => note.opportunityId === id),
            isCompared: state.compare.includes(id),
            documentChecklist: state.documentChecklist[id] || {},
            savedAt: text(previous.savedAt, isoNow().slice(0, 10)),
            updatedAt: isoNow(),
          },
        ];
      }),
    );
    // Keep notes and other status for items that are no longer saved, but mark
    // them as not saved so a reload does not bring back an unsaved record.
    for (const [id, value] of Object.entries(previousSaved)) {
      if (!saved[id]) saved[id] = { ...record(value), isSaved: false };
    }
    const follows = { ...record(personal.follows), opportunities: state.watchlist };
    const next = {
      ...existing,
      version: 2,
      prefs: { ...prefs, lang: locale, theme: state.theme },
      personal: {
        ...personal,
        saved,
        compare: state.compare,
        folders: state.folders,
        folderMembership: state.folderMembership,
        notes: state.notes,
        savedSearches: state.savedSearches,
        notifications: state.notifications,
        documentChecklist: state.documentChecklist,
        tasks: state.tasks,
        follows,
        history: { ...record(personal.history), views: state.history.map((entry) => ({ id: entry.opportunityId, at: entry.viewedAt })) },
        profile: { ...record(personal.profile), ...state.profile },
      },
    };
    window.localStorage.setItem("pn2:state", JSON.stringify(next));
  } catch {
    // The in-memory state remains usable when storage is blocked or full.
  }
}

function downloadJSON(state: WorkspaceState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "pajouhnama-workspace.json";
  anchor.click();
  URL.revokeObjectURL(url);
}

export function WorkspaceProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const [state, setState] = React.useState<WorkspaceState>(defaultState);
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    const initial = readWorkspace();
    setState(initial);
    applyTheme(initial.theme);
    setReady(true);
  }, [locale]);

  React.useEffect(() => {
    if (!ready) return;
    applyTheme(state.theme);
    persistWorkspace(state, locale);
  }, [state, ready, locale]);

  React.useEffect(() => {
    if (
      state.theme !== "system" ||
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = () => applyTheme("system");
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, [state.theme]);

  const value = React.useMemo<WorkspaceContextValue>(
    () => ({
      ...state,
      ready,
      locale,
      toggleSaved: (id) =>
        setState((current) => ({
          ...current,
          saved: current.saved.includes(id)
            ? current.saved.filter((item) => item !== id)
            : [...current.saved, id],
        })),
      toggleCompare: (id) =>
        setState((current) => {
          if (current.compare.includes(id)) {
            return { ...current, compare: current.compare.filter((item) => item !== id) };
          }
          if (current.compare.length >= 3) return current;
          return { ...current, compare: [...current.compare, id] };
        }),
      addTask: (input) =>
        setState((current) => {
          const now = isoNow();
          const task: PlannerTask = {
            id: makeId("task"),
            opportunityId: input.opportunityId,
            title: input.title.trim(),
            description: input.description || "",
            priority: input.priority || "normal",
            status: input.status || "todo",
            dueDate: input.dueDate || "",
            reminderDate: input.reminderDate || "",
            createdAt: now,
            updatedAt: now,
            completedAt: input.completedAt || "",
            notes: input.notes || "",
          };
          return { ...current, tasks: [...current.tasks, task] };
        }),
      updateTask: (id, patch) =>
        setState((current) => ({
          ...current,
          tasks: current.tasks.map((task) =>
            task.id === id
              ? { ...task, ...patch, updatedAt: isoNow() }
              : task,
          ),
        })),
      deleteTask: (id) =>
        setState((current) => ({
          ...current,
          tasks: current.tasks.filter((task) => task.id !== id),
        })),
      setTheme: (theme) => setState((current) => ({ ...current, theme })),
      updateProfile: (patch) =>
        setState((current) => ({
          ...current,
          profile: { ...current.profile, ...patch },
        })),
      createFolder: (input) => {
        const id = makeId("folder");
        setState((current) => {
          const now = isoNow();
          const folder: WorkspaceFolder = {
            id,
            name: input.name.trim(),
            description: input.description?.trim() || "",
            color: "teal",
            createdAt: now,
            updatedAt: now,
          };
          return { ...current, folders: [...current.folders, folder] };
        });
        return id;
      },
      updateFolder: (id, patch) =>
        setState((current) => ({
          ...current,
          folders: current.folders.map((folder) =>
            folder.id === id
              ? { ...folder, ...patch, name: patch.name?.trim() || folder.name, updatedAt: isoNow() }
              : folder,
          ),
        })),
      deleteFolder: (id) =>
        setState((current) => {
          const folderMembership = Object.fromEntries(
            Object.entries(current.folderMembership)
              .map(([opportunityId, folderIds]) => [opportunityId, folderIds.filter((folderId) => folderId !== id)])
              .filter(([, folderIds]) => folderIds.length),
          );
          return { ...current, folders: current.folders.filter((folder) => folder.id !== id), folderMembership };
        }),
      setFolderMembership: (opportunityId, folderIds) =>
        setState((current) => ({
          ...current,
          folderMembership: { ...current.folderMembership, [opportunityId]: Array.from(new Set(folderIds)) },
        })),
      addNote: (opportunityId, noteText) =>
        setState((current) => {
          const now = isoNow();
          const note: WorkspaceNote = {
            id: makeId("note"),
            opportunityId,
            text: noteText.trim(),
            createdAt: now,
            updatedAt: now,
          };
          return { ...current, notes: [...current.notes, note] };
        }),
      updateNote: (id, noteText) =>
        setState((current) => ({
          ...current,
          notes: current.notes.map((note) =>
            note.id === id ? { ...note, text: noteText.trim(), updatedAt: isoNow() } : note,
          ),
        })),
      deleteNote: (id) =>
        setState((current) => ({ ...current, notes: current.notes.filter((note) => note.id !== id) })),
      saveSearch: (input) =>
        setState((current) => {
          const now = isoNow();
          const search: SavedSearch = { ...input, id: makeId("search"), createdAt: now, updatedAt: now, lastResultCount: null };
          return { ...current, savedSearches: [search, ...current.savedSearches] };
        }),
      updateSavedSearch: (id, patch) =>
        setState((current) => ({
          ...current,
          savedSearches: current.savedSearches.map((search) =>
            search.id === id
              ? { ...search, name: patch.name?.trim() || search.name, updatedAt: isoNow() }
              : search,
          ),
        })),
      deleteSavedSearch: (id) =>
        setState((current) => ({ ...current, savedSearches: current.savedSearches.filter((search) => search.id !== id) })),
      markSavedSearchRun: (id, count) =>
        setState((current) => ({
          ...current,
          savedSearches: current.savedSearches.map((search) =>
            search.id === id ? { ...search, lastResultCount: count, updatedAt: isoNow() } : search,
          ),
        })),
      toggleWatch: (opportunityId) =>
        setState((current) => ({
          ...current,
          watchlist: current.watchlist.includes(opportunityId)
            ? current.watchlist.filter((id) => id !== opportunityId)
            : [...current.watchlist, opportunityId],
        })),
      markNotificationRead: (id) =>
        setState((current) => ({
          ...current,
          notifications: current.notifications.map((notification) =>
            notification.id === id ? { ...notification, read: true } : notification,
          ),
        })),
      markAllNotificationsRead: () =>
        setState((current) => ({
          ...current,
          notifications: current.notifications.map((notification) => ({ ...notification, read: true })),
        })),
      clearNotifications: () => setState((current) => ({ ...current, notifications: [] })),
      pushNotification: (input) =>
        setState((current) => {
          const opportunityId = input.opportunityId || "";
          // One event creates one notification: the same opportunity, type and
          // title are not duplicated across multiple saved searches or clicks.
          const duplicate = current.notifications.some(
            (notification) =>
              notification.opportunityId === opportunityId &&
              notification.type === input.type &&
              notification.title === input.title,
          );
          if (duplicate) return current;
          return {
            ...current,
            notifications: [
              {
                id: makeId("notif"),
                type: input.type,
                title: input.title,
                body: input.body || "",
                opportunityId,
                createdAt: isoNow(),
                read: false,
                important: input.important === true,
              },
              ...current.notifications,
            ].slice(0, 200),
          };
        }),
      recordView: (opportunityId) =>
        setState((current) => ({
          ...current,
          history: [
            { opportunityId, viewedAt: isoNow() },
            ...current.history.filter((entry) => entry.opportunityId !== opportunityId),
          ].slice(0, 50),
        })),
      clearHistory: () => setState((current) => ({ ...current, history: [] })),
      toggleDocumentChecklist: (opportunityId, documentId) =>
        setState((current) => {
          const checklist = { ...(current.documentChecklist[opportunityId] || {}) };
          if (checklist[documentId]) delete checklist[documentId];
          else checklist[documentId] = true;
          const next = { ...current.documentChecklist };
          if (Object.keys(checklist).length) next[opportunityId] = checklist;
          else delete next[opportunityId];
          return { ...current, documentChecklist: next };
        }),
      exportData: () => downloadJSON(state),
      clearData: () => {
        if (typeof window !== "undefined") {
          const keys = [
            "pn2:state",
            "pn2:workspace",
            "pn-saved",
            "pn-plans",
            "pn-profile",
            "pn-notes",
            "pn-recent",
            "pn-watches",
            "pn-en",
            "pn-list",
            "pn-records",
            "pn-reports",
            "pn-suggestions",
            "pn-contact",
          ];
          keys.forEach((key) => window.localStorage.removeItem(key));
        }
        setState({ ...defaultState, profile: { ...defaultProfile }, folderMembership: {} });
      },
    }),
    [state, ready, locale],
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace(): WorkspaceContextValue {
  const context = React.useContext(WorkspaceContext);
  if (!context) throw new Error("useWorkspace must be used inside WorkspaceProvider");
  return context;
}

export type { SearchFilters };

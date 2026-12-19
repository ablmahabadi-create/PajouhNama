"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { label, opportunityPath } from "@/domain/catalog";
import { formatShortDate } from "@/domain/date";
import { searchCatalog } from "@/domain/search";
import { withBasePath } from "@/domain/site";
import type { Locale, Opportunity, SavedSearch, SearchFilters } from "@/domain/types";
import { EmptyState } from "./ui";
import { useWorkspace } from "./workspace-provider";

function itemTitle(item: Opportunity, locale: Locale): string {
  return locale === "fa" ? item.fa : item.en;
}

function savedSearchHref(search: SavedSearch, locale: Locale): string {
  const query = new URLSearchParams();
  const { filters } = search;
  if (filters.q) query.set("q", filters.q);
  if (filters.collection && filters.collection !== "all") query.set("collection", filters.collection);
  filters.countries.forEach((code) => query.append("country", code));
  filters.disciplines.forEach((id) => query.append("discipline", id));
  filters.types.forEach((type) => query.append("type", type));
  if (filters.sort && filters.sort !== "relevance") query.set("sort", filters.sort);
  if (filters.dueFrom) query.set("dueFrom", filters.dueFrom);
  if (filters.dueTo) query.set("dueTo", filters.dueTo);
  if (filters.expand) query.set("expand", "1");
  const suffix = query.toString();
  return `/${locale}/search${suffix ? `?${suffix}` : ""}`;
}

export function DocumentChecklist({ item, locale }: { item: Opportunity; locale: Locale }) {
  const { documentChecklist, toggleDocumentChecklist, ready } = useWorkspace();
  const fa = locale === "fa";
  const done = documentChecklist[item.id] || {};
  const documents = item.documents || [];
  const doneCount = documents.filter((document) => done[document.id]).length;
  return (
    <div>
      <p role="status">
        {fa
          ? `${doneCount.toLocaleString("fa-IR")} از ${documents.length.toLocaleString("fa-IR")} مدرک آماده شده است.`
          : `${doneCount} of ${documents.length} documents are ready.`}
      </p>
      <ul className="document-checklist">
        {documents.map((document) => (
          <li key={document.id}>
            <label>
              <input
                type="checkbox"
                checked={Boolean(done[document.id])}
                disabled={!ready}
                onChange={() => toggleDocumentChecklist(item.id, document.id)}
              />{" "}
              <strong>{label(document.name, locale)}</strong> — {document.mandatory ? (fa ? "الزامی" : "Required") : (fa ? "اختیاری" : "Optional")}
              {document.format ? ` · ${document.format}` : ""}
            </label>
          </li>
        ))}
      </ul>
      <p className="form-note">
        {fa
          ? "وضعیت آماده‌سازی مدارک فقط برای همین فرصت و در همین مرورگر ذخیره می‌شود."
          : "Document readiness is saved only for this opportunity and only in this browser."}
      </p>
    </div>
  );
}

export function PersonalOpportunityActions({ item, locale }: { item: Opportunity; locale: Locale }) {
  const {
    folders,
    folderMembership,
    setFolderMembership,
    notes,
    addNote,
    deleteNote,
    watchlist,
    toggleWatch,
    recordView,
  } = useWorkspace();
  const fa = locale === "fa";
  const [noteText, setNoteText] = React.useState("");
  const watched = watchlist.includes(item.id);
  const membership = folderMembership[item.id] || [];
  const itemNotes = notes.filter((note) => note.opportunityId === item.id);

  React.useEffect(() => {
    recordView(item.id);
    // Record once per mounted detail view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.id]);

  return (
    <section className="panel" aria-label={fa ? "اقدام‌های شخصی" : "Personal actions"}>
      <h2>{fa ? "اقدام‌های شخصی من" : "My personal actions"}</h2>
      <div className="card-actions">
        <button type="button" className="button button-outline button-small" aria-pressed={watched} onClick={() => toggleWatch(item.id)}>
          {watched ? (fa ? "حذف از دیده‌بان" : "Remove from watchlist") : (fa ? "افزودن به دیده‌بان" : "Add to watchlist")}
        </button>
      </div>
      {folders.length > 0 && (
        <fieldset className="field field-full">
          <legend>{fa ? "پوشه‌ها" : "Folders"}</legend>
          {folders.map((folder) => (
            <label key={folder.id} style={{ display: "block" }}>
              <input
                type="checkbox"
                checked={membership.includes(folder.id)}
                onChange={(event) =>
                  setFolderMembership(
                    item.id,
                    event.target.checked ? [...membership, folder.id] : membership.filter((id) => id !== folder.id),
                  )
                }
              />{" "}
              {folder.name}
            </label>
          ))}
        </fieldset>
      )}
      <div className="field field-full">
        <label htmlFor={`note-${item.id}`}>{fa ? "یادداشت شخصی" : "Personal note"}</label>
        <textarea id={`note-${item.id}`} className="textarea" value={noteText} onChange={(event) => setNoteText(event.target.value)} />
        <button
          type="button"
          className="button button-primary button-small"
          disabled={!noteText.trim()}
          onClick={() => {
            addNote(item.id, noteText);
            setNoteText("");
          }}
        >
          {fa ? "افزودن یادداشت" : "Add note"}
        </button>
      </div>
      {itemNotes.length > 0 && (
        <ul className="task-list">
          {itemNotes.map((note) => (
            <li key={note.id} className="task-row">
              <div>
                <p>{note.text}</p>
                <small>{formatShortDate(note.updatedAt.slice(0, 10), locale)}</small>
              </div>
              <button type="button" className="button button-danger button-small" onClick={() => deleteNote(note.id)}>
                {fa ? "حذف" : "Delete"}
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="form-note">{fa ? "این یادداشت‌ها فقط در همین مرورگر ذخیره می‌شوند و در URL یا لینک اشتراک قرار نمی‌گیرند." : "These notes are stored only in this browser and are never placed in a URL or share link."}</p>
    </section>
  );
}

export function FoldersView({ items, locale }: { items: Opportunity[]; locale: Locale }) {
  const { folders, folderMembership, saved, createFolder, deleteFolder } = useWorkspace();
  const searchParams = useSearchParams();
  const folderId = searchParams.get("folder") || "";
  const fa = locale === "fa";
  const [name, setName] = React.useState("");
  const [error, setError] = React.useState("");
  if (folderId) return <FolderDetailView items={items} locale={locale} folderId={folderId} />;
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      setError(fa ? "نام پوشه الزامی است." : "Folder name is required.");
      return;
    }
    createFolder({ name });
    setName("");
    setError("");
  };
  return (
    <div className="container content-section">
      <section className="panel">
        <h2>{fa ? "پوشه جدید" : "New folder"}</h2>
        <form onSubmit={submit} className="form-grid">
          <div className="field field-full">
            <label htmlFor="folder-name">{fa ? "نام پوشه" : "Folder name"}</label>
            <input id="folder-name" className="input" value={name} onChange={(event) => setName(event.target.value)} />
          </div>
          {error && <p className="field-error field-full" role="alert">{error}</p>}
          <div className="form-actions field-full"><button className="button button-primary" type="submit">{fa ? "ساخت پوشه" : "Create folder"}</button></div>
        </form>
      </section>
      <div className="card-grid" style={{ marginBlockStart: 20 }}>
        {folders.map((folder) => {
          const count = Object.values(folderMembership).filter((ids) => ids.includes(folder.id)).length;
          return (
            <article className="panel" key={folder.id}>
              <h3><Link href={`/${locale}/folders?folder=${folder.id}`}>{folder.name}</Link></h3>
              <p>{folder.description || (fa ? "بدون توضیح" : "No description")}</p>
              <p>{count} {fa ? "فرصت" : "opportunities"} · {saved.length} {fa ? "ذخیره کل" : "saved total"}</p>
              <div className="card-actions">
                <Link className="button button-outline button-small" href={`/${locale}/folders?folder=${folder.id}`}>{fa ? "باز کردن" : "Open"}</Link>
                <button type="button" className="button button-danger button-small" onClick={() => { if (window.confirm(fa ? `پوشه «${folder.name}» حذف شود؟` : `Delete folder “${folder.name}”?`)) deleteFolder(folder.id); }}>{fa ? "حذف" : "Delete"}</button>
              </div>
            </article>
          );
        })}
      </div>
      {!folders.length && <EmptyState title={fa ? "هنوز پوشه‌ای ساخته نشده" : "No folders yet"} description={fa ? "پوشه بسازید و فرصت‌های ذخیره‌شده را دسته‌بندی کنید." : "Create folders and group saved opportunities."} />}
      <p className="form-note">{items.length} {fa ? "رکورد نمونه در دسترس است." : "sample records are available."}</p>
    </div>
  );
}

export function FolderDetailView({ items, locale, folderId }: { items: Opportunity[]; locale: Locale; folderId: string }) {
  const { folders, folderMembership, notes, saved, setFolderMembership, updateFolder, deleteFolder } = useWorkspace();
  const fa = locale === "fa";
  const folder = folders.find((entry) => entry.id === folderId);
  if (!folder) {
    return <EmptyState title={fa ? "پوشه پیدا نشد" : "Folder not found"} description={fa ? "این پوشه وجود ندارد یا حذف شده است." : "This folder does not exist or was deleted."} action={<Link className="button button-primary" href={`/${locale}/folders`}>{fa ? "همه پوشه‌ها" : "All folders"}</Link>} />;
  }
  const ids = Object.entries(folderMembership).filter(([, folderIds]) => folderIds.includes(folderId)).map(([id]) => id);
  const folderItems = items.filter((item) => ids.includes(item.id) || saved.includes(item.id) && ids.includes(item.id));
  return (
    <div className="container content-section">
      <section className="panel">
        <h2>{folder.name}</h2>
        <p>{folder.description}</p>
        <div className="card-actions">
          <button type="button" className="button button-outline button-small" onClick={() => { const next = window.prompt(fa ? "نام پوشه" : "Folder name", folder.name); if (next?.trim()) updateFolder(folder.id, { name: next }); }}>{fa ? "ویرایش نام" : "Rename"}</button>
          <button type="button" className="button button-danger button-small" onClick={() => { if (window.confirm(fa ? "این پوشه حذف شود؟" : "Delete this folder?")) { deleteFolder(folder.id); window.location.href = withBasePath(`/${locale}/folders`); } }}>{fa ? "حذف پوشه" : "Delete folder"}</button>
          <Link className="button button-ghost button-small" href={`/${locale}/folders`}>{fa ? "بازگشت" : "Back"}</Link>
        </div>
      </section>
      <div className="card-grid" style={{ marginBlockStart: 20 }}>
        {folderItems.map((item) => (
          <article className="opportunity-card" key={item.id}>
            <h3><Link href={opportunityPath(item, locale)}>{itemTitle(item, locale)}</Link></h3>
            <p className="card-summary">{label(item.summary, locale)}</p>
            <p>{notes.filter((note) => note.opportunityId === item.id).length} {fa ? "یادداشت" : "notes"}</p>
            <div className="card-actions">
              <Link className="button button-primary button-small" href={opportunityPath(item, locale)}>{fa ? "جزئیات" : "Details"}</Link>
              <button type="button" className="button button-ghost button-small" onClick={() => setFolderMembership(item.id, (folderMembership[item.id] || []).filter((id) => id !== folderId))}>{fa ? "خارج کردن از پوشه" : "Remove from folder"}</button>
            </div>
          </article>
        ))}
      </div>
      {!folderItems.length && <EmptyState title={fa ? "این پوشه خالی است" : "This folder is empty"} description={fa ? "از صفحه جزئیات فرصت، آن را به این پوشه اضافه کنید." : "Add an opportunity to this folder from its detail page."} />}
    </div>
  );
}

export function WatchlistView({ items, locale }: { items: Opportunity[]; locale: Locale }) {
  const { watchlist, toggleWatch, pushNotification } = useWorkspace();
  const fa = locale === "fa";
  const watched = items.filter((item) => watchlist.includes(item.id));
  const generate = () => {
    watched.forEach((item) => {
      if (!item.deadlineDate) return;
      pushNotification({
        type: "watchlist",
        title: fa ? `مهلت نزدیک: ${itemTitle(item, locale)}` : `Upcoming deadline: ${itemTitle(item, locale)}`,
        body: fa ? `مهلت نمونه ${formatShortDate(item.deadlineDate, locale)}` : `Sample deadline ${formatShortDate(item.deadlineDate, locale)}`,
        opportunityId: item.id,
        important: true,
      });
    });
  };
  return (
    <div className="container content-section">
      <div className="results-toolbar">
        <span className="results-count">{watched.length} {fa ? "مورد تحت نظر" : "watched items"}</span>
        <button type="button" className="button button-outline button-small" onClick={generate} disabled={!watched.length}>{fa ? "ساخت اعلان نمونه" : "Generate sample alerts"}</button>
      </div>
      {watched.length ? <div className="card-grid">{watched.map((item) => (
        <article className="opportunity-card" key={item.id}>
          <h3><Link href={opportunityPath(item, locale)}>{itemTitle(item, locale)}</Link></h3>
          <p className="card-summary">{label(item.summary, locale)}</p>
          <p>{item.deadlineDate ? formatShortDate(item.deadlineDate, locale) : (fa ? "مهلت نامشخص" : "Deadline unknown")}</p>
          <div className="card-actions">
            <Link className="button button-primary button-small" href={opportunityPath(item, locale)}>{fa ? "جزئیات" : "Details"}</Link>
            <button type="button" className="button button-ghost button-small" onClick={() => toggleWatch(item.id)}>{fa ? "حذف از دیده‌بان" : "Remove"}</button>
          </div>
        </article>
      ))}</div> : <EmptyState title={fa ? "دیده‌بان خالی است" : "Your watchlist is empty"} description={fa ? "از صفحه جزئیات فرصت، دکمه دیده‌بان را بزنید." : "Use Add to watchlist on an opportunity detail page."} />}
      <p className="form-note">{fa ? "دیده‌بان محلی است و اعلان واقعی یا ایمیل ارسال نمی‌کند؛ اعلان‌ها فقط نمونه محلی‌اند." : "The watchlist is local and sends no real alerts or emails; notifications are local samples."}</p>
    </div>
  );
}

export function SaveSearchButton({ locale, filters }: { locale: Locale; filters: SearchFilters }) {
  const { saveSearch } = useWorkspace();
  const fa = locale === "fa";
  const [name, setName] = React.useState("");
  const [saved, setSaved] = React.useState(false);
  const submit = () => {
    if (!name.trim()) return;
    const rest: SavedSearch["filters"] = {
      q: filters.q,
      collection: filters.collection,
      countries: filters.countries,
      disciplines: filters.disciplines,
      types: filters.types,
      sort: filters.sort,
      dueFrom: filters.dueFrom,
      dueTo: filters.dueTo,
      expand: filters.expand,
    };
    saveSearch({ name: name.trim(), q: filters.q, filters: rest });
    setName("");
    setSaved(true);
  };
  return (
    <div className="save-search-form">
      <label htmlFor="save-search-name">{fa ? "ذخیره همین جست‌وجو" : "Save this search"}</label>
      <input id="save-search-name" className="input" value={name} onChange={(event) => { setName(event.target.value); setSaved(false); }} placeholder={fa ? "نام جست‌وجو" : "Search name"} />
      <button className="button button-outline button-small" type="button" onClick={submit} disabled={!name.trim()}>{fa ? "ذخیره محلی" : "Save locally"}</button>
      {saved && <span role="status">{fa ? "ذخیره شد" : "Saved"}</span>}
    </div>
  );
}

export function SavedSearchesView({ locale }: { locale: Locale }) {
  const { savedSearches, deleteSavedSearch, updateSavedSearch, markSavedSearchRun } = useWorkspace();
  const fa = locale === "fa";
  return (
    <div className="container content-section">
      {savedSearches.length ? <ul className="task-list">{savedSearches.map((search) => {
        const result = searchCatalog({ ...search.filters, page: 1, pageSize: 12 });
        return (
          <li key={search.id} className="task-row">
            <div>
              <strong>{search.name}</strong>
              <p>{search.q || (fa ? "بدون عبارت" : "No query")} · {result.total} {fa ? "نتیجه" : "results"}{search.lastResultCount !== null ? ` · ${fa ? "آخرین اجرا" : "last run"}: ${search.lastResultCount}` : ""}</p>
            </div>
            <div className="card-actions">
              <Link className="button button-primary button-small" href={savedSearchHref(search, locale)} onClick={() => markSavedSearchRun(search.id, result.total)}>{fa ? "اجرا" : "Run"}</Link>
              <button type="button" className="button button-ghost button-small" onClick={() => { const next = window.prompt(fa ? "نام جست‌وجو" : "Search name", search.name); if (next?.trim()) updateSavedSearch(search.id, { name: next }); }}>{fa ? "تغییر نام" : "Rename"}</button>
              <button type="button" className="button button-ghost button-small" onClick={async () => { const url = `${window.location.origin}${withBasePath(savedSearchHref(search, locale))}`; try { await navigator.clipboard.writeText(url); } catch { window.prompt(fa ? "لینک اشتراک" : "Share link", url); } }}>{fa ? "اشتراک فیلترها" : "Share filters"}</button>
              <button type="button" className="button button-danger button-small" onClick={() => deleteSavedSearch(search.id)}>{fa ? "حذف" : "Delete"}</button>
            </div>
          </li>
        );
      })}</ul> : <EmptyState title={fa ? "جست‌وجوی ذخیره‌شده ندارید" : "No saved searches"} description={fa ? "در صفحه جست‌وجو، فیلترهای دلخواه را ذخیره کنید." : "Save your filters from the search page."} action={<Link className="button button-primary" href={`/${locale}/search`}>{fa ? "جست‌وجو" : "Search"}</Link>} />}
    </div>
  );
}

export function NotificationsView({ locale }: { locale: Locale }) {
  const { notifications, markNotificationRead, markAllNotificationsRead, clearNotifications } = useWorkspace();
  const fa = locale === "fa";
  const unread = notifications.filter((notification) => !notification.read).length;
  return (
    <div className="container content-section">
      <div className="results-toolbar">
        <span className="results-count">{unread} {fa ? "خوانده‌نشده" : "unread"}</span>
        <div className="card-actions">
          <button type="button" className="button button-outline button-small" onClick={markAllNotificationsRead} disabled={!unread}>{fa ? "خوانده‌شدن همه" : "Mark all read"}</button>
          <button type="button" className="button button-danger button-small" onClick={clearNotifications} disabled={!notifications.length}>{fa ? "پاک کردن" : "Clear"}</button>
        </div>
      </div>
      {notifications.length ? <ul className="task-list">{notifications.map((notification) => (
        <li key={notification.id} className="task-row">
          <div>
            <strong>{notification.title}</strong>
            {notification.body && <p>{notification.body}</p>}
            <small>{formatShortDate(notification.createdAt.slice(0, 10), locale)} · {notification.read ? (fa ? "خوانده‌شده" : "read") : (fa ? "خوانده‌نشده" : "unread")}</small>
          </div>
          <div className="card-actions">
            {notification.opportunityId && <Link className="button button-ghost button-small" href={`/${locale}/opportunities/${notification.opportunityId}`} onClick={() => markNotificationRead(notification.id)}>{fa ? "باز کردن" : "Open"}</Link>}
            {!notification.read && <button type="button" className="button button-ghost button-small" onClick={() => markNotificationRead(notification.id)}>{fa ? "خوانده شد" : "Mark read"}</button>}
          </div>
        </li>
      ))}</ul> : <EmptyState title={fa ? "اعلان ندارید" : "No notifications"} description={fa ? "اعلان‌های محلی دیده‌بان و جست‌وجوهای ذخیره‌شده اینجا نمایش داده می‌شوند." : "Local watchlist and saved-search notifications appear here."} />}
      <p className="form-note">{fa ? "این مرکز اعلان فقط داده محلی است؛ هیچ اعلان مرورگر یا ایمیلی ارسال نمی‌شود." : "This notification center is local only; no browser or email notifications are sent."}</p>
    </div>
  );
}

export function HistoryView({ items, locale }: { items: Opportunity[]; locale: Locale }) {
  const { history, clearHistory } = useWorkspace();
  const fa = locale === "fa";
  const entries = history.map((entry) => ({ ...entry, item: items.find((item) => item.id === entry.opportunityId) })).filter((entry) => entry.item);
  return (
    <div className="container content-section">
      <div className="results-toolbar">
        <span className="results-count">{entries.length} {fa ? "بازدید اخیر" : "recent views"}</span>
        <button type="button" className="button button-danger button-small" onClick={clearHistory} disabled={!entries.length}>{fa ? "پاک کردن تاریخچه" : "Clear history"}</button>
      </div>
      {entries.length ? <ul className="task-list">{entries.map((entry) => (
        <li key={entry.opportunityId} className="task-row">
          <div>
            <Link href={opportunityPath(entry.item!, locale)}>{itemTitle(entry.item!, locale)}</Link>
            <p>{formatShortDate(entry.viewedAt.slice(0, 10), locale)}</p>
          </div>
        </li>
      ))}</ul> : <EmptyState title={fa ? "تاریخچه خالی است" : "No view history"} description={fa ? "با باز کردن صفحه جزئیات، بازدیدها اینجا ثبت می‌شوند." : "Opening a detail page records the view here."} />}
      <p className="form-note">{fa ? "تاریخچه فقط در همین مرورگر نگه داشته می‌شود و در URL یا metadata عمومی قرار نمی‌گیرد." : "View history stays in this browser and is never placed in URLs or public metadata."}</p>
    </div>
  );
}

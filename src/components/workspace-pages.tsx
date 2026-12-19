"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { label, opportunityPath } from "@/domain/catalog";
import { buildICS, formatLongDate, formatShortDate, isoToJalali, monthGrid, monthLabel, todayISO, weekdayLabels, type CalendarKind, type ICSEvent } from "@/domain/date";
import type { Locale, Opportunity, PlannerTask } from "@/domain/types";
import { JalaliDatePicker } from "./jalali-date-picker";
import { SaveButton } from "./opportunity-actions";
import { EmptyState } from "./ui";
import { useWorkspace } from "./workspace-provider";

function itemTitle(item: Opportunity, locale: Locale): string {
  return locale === "fa" ? item.fa : item.en;
}

export function SavedOpportunities({ items, locale }: { items: Opportunity[]; locale: Locale }) {
  const { saved } = useWorkspace();
  const fa = locale === "fa";
  const savedItems = items.filter((item) => saved.includes(item.id));
  if (!savedItems.length) {
    return <EmptyState title={fa ? "هنوز فرصتی ذخیره نکرده‌اید" : "You have not saved any opportunities"} description={fa ? "از کارت یا صفحه جزئیات گزینه ذخیره را بزنید؛ داده در همین مرورگر می‌ماند." : "Use Save on a card or detail page; data stays in this browser."} action={<Link className="button button-primary" href={`/${locale}/search`}>{fa ? "کشف فرصت‌ها" : "Discover opportunities"}</Link>} />;
  }
  return <div className="card-grid">{savedItems.map((item) => <article className="opportunity-card" key={item.id}><div className="card-badges"><span className="type-badge">{item.recordType === "need" ? (fa ? "نیاز پژوهشی" : "Research need") : (fa ? "فرصت" : "Opportunity")}</span></div><h3><Link href={opportunityPath(item, locale)}>{itemTitle(item, locale)}</Link></h3><p className="card-summary">{label(item.summary, locale)}</p><p>{item.deadlineDate ? formatShortDate(item.deadlineDate, locale) : (fa ? "مهلت نامشخص" : "Deadline unknown")}</p><div className="card-actions"><Link className="button button-primary button-small" href={opportunityPath(item, locale)}>{fa ? "جزئیات" : "Details"}</Link><SaveButton id={item.id} /></div></article>)}</div>;
}

export function WorkspaceOverview({ items, locale }: { items: Opportunity[]; locale: Locale }) {
  const { saved, tasks, compare } = useWorkspace();
  const fa = locale === "fa";
  const upcoming = tasks.filter((task) => task.dueDate && task.status !== "done").slice(0, 5);
  const savedItems = items.filter((item) => saved.includes(item.id)).slice(0, 4);
  return <>
    <div className="workspace-grid container">
      <div className="stat-card"><strong>{saved.length}</strong><span>{fa ? "فرصت ذخیره‌شده" : "Saved opportunities"}</span></div>
      <div className="stat-card"><strong>{tasks.filter((task) => task.status !== "done").length}</strong><span>{fa ? "وظیفه باز" : "Open tasks"}</span></div>
      <div className="stat-card"><strong>{compare.length}</strong><span>{fa ? "مورد در مقایسه" : "In comparison"}</span></div>
    </div>
    <div className="detail-layout container content-section">
      <section className="panel"><h2>{fa ? "اقدام‌های بعدی" : "Next actions"}</h2>{upcoming.length ? <ul>{upcoming.map((task) => <li key={task.id}><Link href={`/${locale}/planner`}>{task.title}</Link> — {task.dueDate ? formatShortDate(task.dueDate, locale, fa ? "jalali" : "gregorian") : (fa ? "بدون تاریخ" : "No date")}</li>)}</ul> : <p>{fa ? "وظیفه‌ای ثبت نشده است." : "No tasks have been added."}</p>}<Link className="button button-outline" href={`/${locale}/planner`}>{fa ? "باز کردن برنامه‌ریز" : "Open planner"}</Link></section>
      <aside className="detail-sidebar"><section className="panel"><h2>{fa ? "ذخیره‌های اخیر" : "Recent saved items"}</h2>{savedItems.length ? <ul>{savedItems.map((item) => <li key={item.id}><Link href={opportunityPath(item, locale)}>{itemTitle(item, locale)}</Link></li>)}</ul> : <p>{fa ? "موردی ذخیره نشده" : "Nothing saved yet"}</p>}<Link className="button button-ghost" href={`/${locale}/saved`}>{fa ? "همه ذخیره‌ها" : "All saved items"}</Link></section></aside>
    </div>
    <div className="container form-note">{fa ? "اطلاعات این فضای کاری فقط در همین مرورگر ذخیره می‌شود و میان دستگاه‌ها همگام نیست." : "Workspace data is stored only in this browser and is not synchronized across devices."}</div>
  </>;
}

export function PlannerView({ items, locale, initialOpportunityId = "" }: { items: Opportunity[]; locale: Locale; initialOpportunityId?: string }) {
  const { tasks, addTask, updateTask, deleteTask } = useWorkspace();
  const searchParams = useSearchParams();
  const queryOpportunity = initialOpportunityId || searchParams.get("opportunity") || "";
  const fa = locale === "fa";
  const [opportunityId, setOpportunityId] = React.useState(queryOpportunity || items[0]?.id || "");
  React.useEffect(() => {
    if (queryOpportunity && items.some((item) => item.id === queryOpportunity)) setOpportunityId(queryOpportunity);
  }, [queryOpportunity, items]);
  const [title, setTitle] = React.useState("");
  const [dueDate, setDueDate] = React.useState("");
  const [priority, setPriority] = React.useState<PlannerTask["priority"]>("normal");
  const [editingId, setEditingId] = React.useState("");
  const [editingTitle, setEditingTitle] = React.useState("");
  const [error, setError] = React.useState("");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!opportunityId || !title.trim()) {
      setError(fa ? "انتخاب فرصت و عنوان وظیفه الزامی است." : "Select an opportunity and enter a task title.");
      return;
    }
    addTask({ opportunityId, title, dueDate, priority });
    setTitle("");
    setDueDate("");
    setError("");
  };

  return <div className="detail-layout container content-section">
    <section className="panel">
      <h2>{fa ? "وظیفه جدید" : "New task"}</h2>
      <form onSubmit={submit} className="form-grid">
        <div className="field field-full"><label htmlFor="task-opportunity">{fa ? "فرصت" : "Opportunity"}</label><select id="task-opportunity" className="select" value={opportunityId} onChange={(event) => setOpportunityId(event.target.value)}><option value="">{fa ? "انتخاب کنید" : "Select"}</option>{items.map((item) => <option key={item.id} value={item.id}>{itemTitle(item, locale)}</option>)}</select></div>
        <div className="field field-full"><label htmlFor="task-title">{fa ? "عنوان وظیفه" : "Task title"}</label><input id="task-title" className="input" value={title} onChange={(event) => setTitle(event.target.value)} placeholder={fa ? "مثلاً مطالعه راهنما" : "e.g. Read the guidelines"} /></div>
        <JalaliDatePicker label={fa ? "سررسید شخصی" : "Personal due date"} value={dueDate} onChange={setDueDate} locale={locale} calendar="jalali" />
        <div className="field"><label htmlFor="task-priority">{fa ? "اولویت" : "Priority"}</label><select id="task-priority" className="select" value={priority} onChange={(event) => setPriority(event.target.value as PlannerTask["priority"])}><option value="low">{fa ? "کم" : "Low"}</option><option value="normal">{fa ? "عادی" : "Normal"}</option><option value="high">{fa ? "زیاد" : "High"}</option><option value="urgent">{fa ? "فوری" : "Urgent"}</option></select></div>
        {error && <p className="field-error field-full" role="alert">{error}</p>}
        <div className="form-actions field-full"><button className="button button-primary" type="submit">{fa ? "افزودن وظیفه" : "Add task"}</button></div>
      </form>
    </section>
    <section className="panel">
      <h2>{fa ? "وظایف من" : "My tasks"} <span className="type-badge">{tasks.length}</span></h2>
      {!tasks.length ? <p>{fa ? "هنوز وظیفه‌ای ساخته نشده" : "No tasks yet"}</p> : <ul className="task-list">{tasks.map((task) => <li key={task.id} className="task-row"><div>{editingId === task.id ? <input className="input" value={editingTitle} onChange={(event) => setEditingTitle(event.target.value)} /> : <strong>{task.title}</strong>}<p>{task.opportunityId} · {task.dueDate ? formatShortDate(task.dueDate, locale, fa ? "jalali" : "gregorian") : (fa ? "بدون تاریخ" : "No date")}</p></div><select aria-label={fa ? "وضعیت وظیفه" : "Task status"} value={task.status} onChange={(event) => updateTask(task.id, { status: event.target.value as PlannerTask["status"] })}><option value="todo">{fa ? "انجام نشده" : "To do"}</option><option value="in_progress">{fa ? "در حال انجام" : "In progress"}</option><option value="done">{fa ? "انجام شده" : "Done"}</option></select><div className="card-actions">{editingId === task.id ? <button type="button" className="button button-primary button-small" onClick={() => { if (editingTitle.trim()) { updateTask(task.id, { title: editingTitle.trim() }); setEditingId(""); } }}>{fa ? "ذخیره" : "Save"}</button> : <button type="button" className="button button-ghost button-small" onClick={() => { setEditingId(task.id); setEditingTitle(task.title); }}>{fa ? "ویرایش" : "Edit"}</button>}<button type="button" className="button button-danger button-small" onClick={() => { if (window.confirm(fa ? "این وظیفه حذف شود؟" : "Delete this task?")) deleteTask(task.id); }}>{fa ? "حذف" : "Delete"}</button></div></li>)}</ul>}
    </section>
  </div>;
}

interface CalendarEventItem extends ICSEvent {
  kind: "official" | "task";
  opportunityId?: string;
}

export function CalendarView({ items, locale }: { items: Opportunity[]; locale: Locale }) {
  const { tasks } = useWorkspace();
  const fa = locale === "fa";
  const [calendar, setCalendar] = React.useState<CalendarKind>("jalali");
  const [view, setView] = React.useState(() => {
    const jalali = isoToJalali(todayISO());
    return jalali ? { year: jalali.jy, month: jalali.jm } : { year: 1404, month: 1 };
  });
  const [selectedDate, setSelectedDate] = React.useState(todayISO());
  const events = React.useMemo<CalendarEventItem[]>(() => [
    ...items.filter((item) => item.deadlineDate).map((item) => ({ uid: `opportunity-${item.id}`, title: itemTitle(item, locale), date: item.deadlineDate!, kind: "official" as const, opportunityId: item.id, description: label(item.summary, locale), url: undefined })),
    ...tasks.filter((task) => task.dueDate).map((task) => ({ uid: `task-${task.id}`, title: task.title, date: task.dueDate, kind: "task" as const, opportunityId: task.opportunityId, description: task.description })),
  ], [items, tasks, locale]);
  const grid = monthGrid(view.year, view.month, calendar);
  const selectedEvents = events.filter((event) => event.date === selectedDate);
  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(events.length / pageSize));
  const [listPage, setListPage] = React.useState(1);
  const safePage = Math.min(listPage, totalPages);
  const pagedEvents = events.slice((safePage - 1) * pageSize, safePage * pageSize);
  const goToday = () => {
    const today = todayISO();
    setSelectedDate(today);
    if (calendar === "jalali") {
      const jalali = isoToJalali(today);
      if (jalali) setView({ year: jalali.jy, month: jalali.jm });
    } else {
      const [year, month] = today.split("-").map(Number);
      setView({ year, month });
    }
  };

  const changeCalendar = (next: CalendarKind) => {
    setCalendar(next);
    const iso = selectedDate || todayISO();
    if (next === "jalali") {
      const jalali = isoToJalali(iso);
      if (jalali) setView({ year: jalali.jy, month: jalali.jm });
    } else {
      const [year, month] = iso.split("-").map(Number);
      setView({ year, month });
    }
  };
  const moveMonth = (direction: number) => {
    let year = view.year;
    let month = view.month + direction;
    if (month < 1) { month = 12; year -= 1; }
    if (month > 12) { month = 1; year += 1; }
    setView({ year, month });
  };
  const exportCalendar = () => {
    const ics = buildICS(
      events.map((event) => ({
        uid: event.uid,
        title: event.title,
        date: event.date,
        description: event.description,
        url: event.url,
      })),
    );
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "pajouhnama-calendar.ics";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return <div className="container content-section">
    <div className="results-toolbar"><div className="calendar-switch"><button type="button" aria-pressed={calendar === "jalali"} onClick={() => changeCalendar("jalali")}>{fa ? "شمسی" : "Jalali"}</button><button type="button" aria-pressed={calendar === "gregorian"} onClick={() => changeCalendar("gregorian")}>{fa ? "میلادی" : "Gregorian"}</button></div><button type="button" className="button button-primary" onClick={exportCalendar}>{fa ? "دانلود ICS" : "Download ICS"}</button></div>
    <section className="panel">
      <div className="date-picker-toolbar"><button type="button" onClick={goToday}>{fa ? "امروز" : "Today"}</button><button type="button" onClick={() => moveMonth(-1)} aria-label={fa ? "ماه قبل" : "Previous month"}>‹</button><h2>{monthLabel(view.year, view.month, locale, calendar)}</h2><button type="button" onClick={() => moveMonth(1)} aria-label={fa ? "ماه بعد" : "Next month"}>›</button></div>
      <div className="calendar-grid" role="grid">{weekdayLabels(locale, calendar).map((day) => <span role="columnheader" key={day}>{day}</span>)}{grid.cells.map((cell, index) => cell ? <button type="button" role="gridcell" key={cell.iso} className={selectedDate === cell.iso ? "is-selected" : ""} aria-selected={selectedDate === cell.iso} onClick={() => setSelectedDate(cell.iso)}>{locale === "fa" ? cell.day.toLocaleString("fa-IR") : cell.day}{events.some((event) => event.date === cell.iso) && <span className="event-dot" aria-label={fa ? "رویداد دارد" : "Has events"} />}</button> : <span role="gridcell" key={`empty-${index}`} />)}</div>
    </section>
    <div className="detail-layout" style={{ marginBlockStart: 20 }}><section className="panel"><h2>{fa ? "رویدادهای روز انتخابی" : "Events on selected day"}</h2><p>{formatLongDate(selectedDate, locale, calendar)}</p>{selectedEvents.length ? <ul>{selectedEvents.map((event) => <li key={event.uid}><strong>{event.title}</strong> — {event.kind === "official" ? (fa ? "مهلت رسمی نمونه" : "Sample official deadline") : (fa ? "وظیفه شخصی" : "Personal task")}</li>)}</ul> : <p>{fa ? "رویدادی در این روز نیست." : "No events on this day."}</p>}</section><section className="panel"><h2>{fa ? "همه رویدادها" : "All events"}</h2><p>{events.length} {fa ? "رویداد" : "events"} · {fa ? "صفحه" : "Page"} {safePage}/{totalPages}</p><ol start={(safePage - 1) * pageSize + 1}>{pagedEvents.map((event) => <li key={event.uid}>{formatShortDate(event.date, locale, calendar)} — {event.title}</li>)}</ol>{totalPages > 1 && <nav className="pagination" aria-label={fa ? "صفحه‌بندی رویدادها" : "Event pagination"}><button type="button" className="button button-ghost button-small" disabled={safePage <= 1} onClick={() => setListPage(safePage - 1)}>{fa ? "قبلی" : "Previous"}</button>{Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => <button type="button" key={page} className={page === safePage ? "button button-primary button-small" : "button button-ghost button-small"} aria-current={page === safePage ? "page" : undefined} onClick={() => setListPage(page)}>{locale === "fa" ? page.toLocaleString("fa-IR") : page}</button>)}<button type="button" className="button button-ghost button-small" disabled={safePage >= totalPages} onClick={() => setListPage(safePage + 1)}>{fa ? "بعدی" : "Next"}</button></nav>}</section></div>
  </div>;
}

export function ProfileForm({ locale }: { locale: Locale }) {
  const { profile, updateProfile } = useWorkspace();
  const fa = locale === "fa";
  const [form, setForm] = React.useState(profile);
  const [saved, setSaved] = React.useState(false);

  // The provider hydrates local storage after the first render; sync the form
  // once so a reload shows the stored profile instead of an empty form.
  React.useEffect(() => {
    setForm(profile);
  }, [profile]);
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    updateProfile(form);
    setSaved(true);
  };
  return <section className="panel container content-section"><h2>{fa ? "پروفایل پژوهشی اختیاری" : "Optional research profile"}</h2><p>{fa ? "تکمیل این بخش الزامی نیست و برای دریافت توصیه‌های محلی استفاده می‌شود." : "This section is optional and is used for local recommendations."}</p><form onSubmit={submit} className="form-grid"><div className="field"><label htmlFor="profile-name">{fa ? "نام نمایشی" : "Display name"}</label><input id="profile-name" className="input" value={form.displayName} onChange={(event) => setForm({ ...form, displayName: event.target.value })} /></div><div className="field"><label htmlFor="profile-email">{fa ? "ایمیل اختیاری" : "Optional email"}</label><input id="profile-email" type="email" className="input" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></div><div className="field field-full"><label htmlFor="profile-areas">{fa ? "حوزه‌های علاقه (با کاما جدا کنید)" : "Research interests (comma separated)"}</label><input id="profile-areas" className="input" value={form.researchAreas.join(", ")} onChange={(event) => setForm({ ...form, researchAreas: event.target.value.split(",").map((value) => value.trim()).filter(Boolean) })} /></div><div className="field"><label htmlFor="profile-discipline">{fa ? "رشته اصلی" : "Main discipline"}</label><input id="profile-discipline" className="input" value={form.mainDisciplineId} onChange={(event) => setForm({ ...form, mainDisciplineId: event.target.value })} /></div><div className="field"><label htmlFor="profile-countries">{fa ? "کشورهای موردعلاقه" : "Preferred countries"}</label><input id="profile-countries" className="input" value={form.preferredCountries.join(",")} onChange={(event) => setForm({ ...form, preferredCountries: event.target.value.split(",").map((value) => value.trim()).filter(Boolean) })} /></div><div className="form-actions field-full"><button className="button button-primary" type="submit">{fa ? "ذخیره پروفایل" : "Save profile"}</button>{saved && <span role="status">{fa ? "ذخیره شد" : "Saved"}</span>}</div></form></section>;
}

export function SettingsForm({ locale }: { locale: Locale }) {
  const { theme, setTheme, exportData, clearData } = useWorkspace();
  const fa = locale === "fa";
  return <section className="panel container content-section"><h2>{fa ? "تنظیمات و داده من" : "Settings and my data"}</h2><div className="field" style={{ maxWidth: 320 }}><label htmlFor="theme-setting">{fa ? "پوسته" : "Theme"}</label><select id="theme-setting" className="select" value={theme} onChange={(event) => setTheme(event.target.value as typeof theme)}><option value="system">{fa ? "هم‌سو با سیستم" : "System"}</option><option value="light">{fa ? "روشن" : "Light"}</option><option value="dark">{fa ? "تیره" : "Dark"}</option></select></div><div className="form-actions"><button type="button" className="button button-outline" onClick={exportData}>{fa ? "خروجی JSON اطلاعات من" : "Export my JSON data"}</button><button type="button" className="button button-danger" onClick={() => { if (window.confirm(fa ? "همه داده محلی پژوه‌نما پاک شود؟ این عمل قابل بازگشت نیست." : "Clear all local PajouhNama data? This cannot be undone.")) clearData(); }}>{fa ? "پاک کردن داده محلی" : "Clear local data"}</button></div><p className="form-note">{fa ? "ذخیره محلی معادل ذخیره امن یا احراز هویت نیست. قبل از پاک کردن، خروجی بگیرید." : "Local storage is not secure storage or authentication. Export your data before clearing it."}</p></section>;
}

// Notifications page (§30).
import { t, getLang, bi, num } from "../core/i18n.js";
import { esc, icon } from "../core/dom.js";
import { href } from "../core/router.js";
import { getState } from "../core/store.js";
import { listNotifications, markNotificationRead, deleteNotification, markAllNotificationsRead, clearReadNotifications } from "../services/personal.js";

export function render(route) {
  const L = getLang();
  const notes = listNotifications("all");
  return `
  <section class="notifications-page">
    <div class="container">
      <h1>${icon("bell", 24)} ${esc(t("notifications.title"))}</h1>
      <p class="muted">${esc(t("notifications.sub"))}</p>
      <div class="row row-wrap" style="margin-bottom:var(--sp-4)">
        <button type="button" class="btn btn-outline btn-sm" id="mark-all-read">${esc(t("notifications.markAllRead"))}</button>
        <button type="button" class="btn btn-outline btn-sm danger" id="clear-read">${esc(t("notifications.clearRead"))}</button>
      </div>
      <div class="notification-list">
        ${notes.length ? notes.map((n) => `
          <div class="notification-item ${n.read ? "read" : "unread"}">
            <div class="notif-head">
              <span class="badge ${n.type === "cancel" ? "badge-danger" : n.type === "change" ? "badge-warning" : "badge-info"}">${esc(t("notif.type." + n.type) || n.type)}</span>
              <span class="muted small">${esc(new Date(n.at).toLocaleString(L === "fa" ? "fa-IR" : "en-US"))}</span>
            </div>
            <h4>${esc(bi(n.title, L))}</h4>
            <p>${esc(bi(n.body, L) || "")}</p>
            ${n.opportunityId ? `<a class="btn btn-outline btn-sm" href="${href(`opportunity/${n.opportunityId}`)}">${esc(t("notifications.viewOpportunity"))}</a>` : ""}
            <button type="button" class="icon-btn" data-mark-read="${esc(n.id)}" aria-label="${esc(t("notifications.markRead"))}">${icon("check", 16)}</button>
            <button type="button" class="icon-btn danger" data-delete-notif="${esc(n.id)}" aria-label="${esc(t("notifications.delete"))}">${icon("x", 16)}</button>
          </div>
        `).join("") : `<div class="empty-state">${icon("bell", 44)}<h2>${esc(t("notifications.noNotifications"))}</h2><p>${esc(t("notifications.noNotificationsText"))}</p></div>`}
      </div>
    </div>
  </section>`;
}

export function bind(route) {
  document.getElementById("mark-all-read")?.addEventListener("click", () => {
    markAllNotificationsRead();
    location.reload();
  });
  document.getElementById("clear-read")?.addEventListener("click", () => {
    clearReadNotifications();
    location.reload();
  });
  document.querySelectorAll('[data-mark-read]').forEach((b) => {
    b.addEventListener("click", () => {
      markNotificationRead(b.dataset.markRead, true);
      location.reload();
    });
  });
  document.querySelectorAll('[data-delete-notif]').forEach((b) => {
    b.addEventListener("click", () => {
      deleteNotification(b.dataset.deleteNotif);
      location.reload();
    });
  });
}

export function title() {
  return t("notifications.title");
}
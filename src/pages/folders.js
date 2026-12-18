// Folders page (§29). Create, rename, delete folders.
import { t, getLang, bi, num } from "../core/i18n.js";
import { esc, icon } from "../core/dom.js";
import { href } from "../core/router.js";
import { getState } from "../core/store.js";
import { listFolders, createFolder, updateFolder, deleteFolder } from "../services/personal.js";

export function render(route) {
  const L = getLang();
  const folders = listFolders();
  return `
  <section class="folders-page">
    <div class="container">
      <h1>${icon("folder", 24)} ${esc(t("folders.title"))}</h1>
      <p class="muted">${esc(t("folders.sub"))}</p>
      <div class="row row-wrap">
        <input type="text" id="new-folder-name" placeholder="${esc(t("folders.newName"))}" class="input" maxlength="60">
        <button type="button" class="btn btn-primary" id="add-folder">${icon("folder-plus", 16)} ${esc(t("folders.add"))}</button>
      </div>
      <div class="card-grid" style="margin-top:var(--sp-4)">
        ${folders.length ? folders.map((f) => `
          <article class="folder-card">
            <div class="folder-badge" style="background:var(--${f.color || "teal"})">${icon(f.icon || "folder", 20)}</div>
            <h3>${esc(f.name)}</h3>
            <p class="muted small">${esc(f.description || t("folders.noDesc"))}</p>
            <div class="card-actions">
              <button type="button" class="btn btn-outline btn-sm" data-rename-folder="${esc(f.id)}">${esc(t("folders.rename"))}</button>
              <button type="button" class="btn btn-outline btn-sm danger" data-delete-folder="${esc(f.id)}">${esc(t("folders.delete"))}</button>
            </div>
          </article>
        `).join("") : `<div class="empty-state">${icon("folder", 44)}<h2>${esc(t("folders.noFolders"))}</h2><p>${esc(t("folders.noFoldersText"))}</p></div>`}
      </div>
    </div>
  </section>`;
}

export function bind(route) {
  const L = getLang();
  document.getElementById("add-folder")?.addEventListener("click", () => {
    const input = document.getElementById("new-folder-name");
    const name = (input?.value || "").trim();
    if (!name) return;
    try {
      createFolder({ name });
      input.value = "";
      location.reload();
    } catch { toast(t("folders.addError")); }
  });
  document.querySelectorAll('[data-delete-folder]').forEach((b) => {
    b.addEventListener("click", () => {
      if (confirm(t("folders.deleteConfirm"))) {
        deleteFolder(b.dataset.deleteFolder);
        location.reload();
      }
    });
  });
  document.querySelectorAll('[data-rename-folder]').forEach((b) => {
    b.addEventListener("click", () => {
      const name = prompt(t("folders.renamePrompt"));
      if (name) {
        updateFolder(b.dataset.renameFolder, { name });
        location.reload();
      }
    });
  });
}

export function title() {
  return t("folders.title");
}
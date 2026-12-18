// DOM helpers: escaping, icons, modals with focus management, toasts, downloads.
import { safeUrl } from "./normalize.js";

export function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function attr(value) {
  return esc(value);
}

export function icon(name, size = 19) {
  const p =
    (typeof globalThis !== "undefined" && globalThis.paths && globalThis.paths[name]) ||
    '<circle cx="12" cy="12" r="9" />';
  return `<svg aria-hidden="true" focusable="false" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none">${p}</svg>`;
}

// Icons are decorative unless a visible label is absent; callers pass aria-label.
export function iconButton(action, name, label, active = false, extraClass = "") {
  return `<button type="button" class="icon-btn ${extraClass} ${active ? "is-active" : ""}" data-action="${attr(action)}" aria-label="${attr(label)}" title="${attr(label)}" ${active ? 'aria-pressed="true"' : ""}>${icon(name, 20)}</button>`;
}

export function safeHref(url) {
  return safeUrl(url);
}

const FOCUSABLE = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type=hidden])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

export function focusables(root) {
  if (!root) return [];
  return [...root.querySelectorAll(FOCUSABLE)].filter(
    (el) => el.offsetParent !== null || el === document.activeElement,
  );
}

// ---- Modal / dialog with focus trap + restore -----------------------------
let modalState = { returnFocus: null, onClose: null };
let opener = null;

export function openModal({ title = "", body = "", wide = false, labelledBy = "modal-title", onClose = null } = {}) {
  const dialog = document.getElementById("modal");
  if (!dialog) return null;
  if (dialog.open) closeModal({ restore: false });
  modalState.onClose = onClose;
  opener = document.activeElement;
  const titleId = labelledBy;
  dialog.className = "modal" + (wide ? " modal-wide" : "");
  dialog.innerHTML = `
    <div class="modal-head">
      <h2 id="${titleId}" class="modal-title">${esc(title)}</h2>
      <button type="button" class="icon-btn" data-action="close-modal" aria-label="Close">${icon("x", 20)}</button>
    </div>
    <div class="modal-body">${body}</div>`;
  if (!dialog.open) dialog.showModal();
  document.body.classList.add("has-modal");
  const first = focusables(dialog)[0];
  if (first) first.focus({ preventScroll: true });
  return dialog;
}

export function closeModal({ restore = true } = {}) {
  const dialog = document.getElementById("modal");
  if (!dialog) return;
  if (dialog.open) dialog.close();
  document.body.classList.remove("has-modal");
  const cb = modalState.onClose;
  modalState.onClose = null;
  if (typeof cb === "function") cb();
  if (restore) {
    if (opener && document.contains(opener) && typeof opener.focus === "function") {
      try {
        opener.focus({ preventScroll: true });
      } catch {
        /* ignore */
      }
    }
  }
  opener = null;
}

export function initModal() {
  const dialog = document.getElementById("modal");
  if (!dialog) return;
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) closeModal();
  });
  dialog.addEventListener("cancel", (e) => {
    e.preventDefault();
    closeModal();
  });
  dialog.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      closeModal();
      return;
    }
    if (e.key !== "Tab") return;
    const list = focusables(dialog);
    if (!list.length) return;
    const first = list[0];
    const last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });
}

// ---- Toast / live region --------------------------------------------------
let toastTimer = null;
export function toast(message) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = message;
  el.classList.add("is-on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("is-on"), 3200);
}

export function announce(message) {
  const el = document.getElementById("live");
  if (!el) return;
  el.textContent = "";
  setTimeout(() => {
    el.textContent = message;
  }, 30);
}

// ---- Confirmation (uses the same accessible dialog) -----------------------
export function confirmDialog({ title, message, confirmText = "OK", cancelText = "Cancel", danger = false }) {
  return new Promise((resolve) => {
    const dialog = document.getElementById("confirm");
    if (!dialog) {
      resolve(window.confirm(message));
      return;
    }
    const prev = document.activeElement;
    dialog.innerHTML = `
      <div class="confirm-box" role="document">
        <h2 id="confirm-title" class="modal-title">${esc(title)}</h2>
        <p>${esc(message)}</p>
        <div class="form-actions">
          <button type="button" class="btn btn-ghost" data-confirm="no">${esc(cancelText)}</button>
          <button type="button" class="btn ${danger ? "btn-danger" : "btn-primary"}" data-confirm="yes">${esc(confirmText)}</button>
        </div>
      </div>`;
    dialog.showModal();
    const finish = (val) => {
      if (dialog.open) dialog.close();
      dialog.innerHTML = "";
      document.removeEventListener("keydown", onKey);
      if (prev && prev.focus) prev.focus({ preventScroll: true });
      resolve(val);
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        finish(false);
      }
    };
    document.addEventListener("keydown", onKey);
    dialog.onclick = (e) => {
      const b = e.target.closest("[data-confirm]");
      if (b) finish(b.dataset.confirm === "yes");
    };
    dialog.oncancel = (e) => {
      e.preventDefault();
      finish(false);
    };
    const focusBtn = dialog.querySelector('[data-confirm="no"]');
    if (focusBtn) focusBtn.focus();
  });
}

// ---- Download helpers -----------------------------------------------------
export function download(name, text, type = "text/plain;charset=utf-8") {
  try {
    const blob = new Blob([text], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 15000);
    return true;
  } catch {
    return false;
  }
}

export async function copyText(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fallthrough */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

export function flagImg(code, alt = "") {
  const known = ["au", "ch", "eu", "gb", "ca", "de"];
  if (known.includes(code)) {
    return `<img class="flag" src="assets/flags/${esc(code)}.png" alt="${esc(alt)}" width="20" height="14" loading="lazy">`;
  }
  return `<span class="flag-code" aria-hidden="true">${esc(String(code || "").toUpperCase())}</span>`;
}

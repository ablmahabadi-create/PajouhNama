// Settings page (§24). Language, theme, calendar, timezone, privacy, export/delete.
import { t, getLang, bi, num } from "../core/i18n.js";
import { esc, icon } from "../core/dom.js";
import { href } from "../core/router.js";
import { getState, update } from "../core/store.js";
import { exportUserData, deleteAllPersonalData, removeHistoryOnly, setPref } from "../services/personal.js";

export function render(route) {
  const L = getLang();
  const s = getState().prefs;
  return `
  <section class="settings-page">
    <div class="container">
      <h1>${icon("settings", 24)} ${esc(t("settings.title"))}</h1>
      <p class="muted">${esc(t("settings.sub"))}</p>
      
      <section class="settings-section">
        <h2>${icon("languages", 20)} ${esc(t("settings.language"))}</h2>
        <div class="row row-wrap">
          <button type="button" class="btn ${s.lang === "fa" ? "btn-primary" : "btn-outline"}" data-set-lang="fa">${esc(t("common.langFa"))}</button>
          <button type="button" class="btn ${s.lang === "en" ? "btn-primary" : "btn-outline"}" data-set-lang="en">${esc(t("common.langEn"))}</button>
        </div>
      </section>

      <section class="settings-section">
        <h2>${icon("sun", 20)} ${esc(t("settings.theme"))}</h2>
        <div class="row row-wrap">
          <button type="button" class="btn ${s.theme === "light" ? "btn-primary" : "btn-outline"}" data-set-theme="light">${esc(t("common.themeLight"))}</button>
          <button type="button" class="btn ${s.theme === "dark" ? "btn-primary" : "btn-outline"}" data-set-theme="dark">${esc(t("common.themeDark"))}</button>
          <button type="button" class="btn ${s.theme === "system" ? "btn-primary" : "btn-outline"}" data-set-theme="system">${esc(t("common.themeSystem"))}</button>
        </div>
      </section>

      <section class="settings-section">
        <h2>${icon("calendar-days", 20)} ${esc(t("settings.calendar"))}</h2>
        <div class="row row-wrap">
          <button type="button" class="btn ${s.calendar === "jalali" ? "btn-primary" : "btn-outline"}" data-set-calendar="jalali">${esc(t("settings.calJalali"))}</button>
          <button type="button" class="btn ${s.calendar === "gregorian" ? "btn-primary" : "btn-outline"}" data-set-calendar="gregorian">${esc(t("settings.calGregorian"))}</button>
        </div>
      </section>

      <section class="settings-section">
        <h2>${icon("layout-grid", 20)} ${esc(t("settings.results"))}</h2>
        <label class="field"><span>${esc(t("settings.pageSize"))}</span>
          <select class="select" id="page-size">
            <option value="9" ${s.pageSize === 9 ? "selected" : ""}>9</option>
            <option value="18" ${s.pageSize === 18 ? "selected" : ""}>18</option>
            <option value="36" ${s.pageSize === 36 ? "selected" : ""}>36</option>
          </select>
        </label>
      </section>

      <section class="settings-section">
        <h2>${icon("shield-check", 20)} ${esc(t("settings.privacy"))}</h2>
        <p class="muted">${esc(t("settings.privacyText"))}</p>
        <button type="button" class="btn btn-outline btn-sm" id="export-data">${icon("download", 16)} ${esc(t("settings.exportData"))}</button>
        <button type="button" class="btn btn-outline btn-sm danger" id="clear-history">${icon("trash-2", 16)} ${esc(t("settings.clearHistory"))}</button>
        <button type="button" class="btn btn-danger btn-sm" id="delete-all-data">${icon("trash", 16)} ${esc(t("settings.deleteAllData"))}</button>
      </section>
    </div>
  </section>`;
}

export function bind(route) {
  document.querySelectorAll('[data-set-lang]').forEach((b) => {
    b.addEventListener("click", () => {
      setPref("lang", b.dataset.setLang);
      location.reload();
    });
  });
  document.querySelectorAll('[data-set-theme]').forEach((b) => {
    b.addEventListener("click", () => {
      setPref("theme", b.dataset.setTheme);
      location.reload();
    });
  });
  document.querySelectorAll('[data-set-calendar]').forEach((b) => {
    b.addEventListener("click", () => {
      setPref("calendar", b.dataset.setCalendar);
      location.reload();
    });
  });
  document.getElementById("page-size")?.addEventListener("change", (e) => {
    setPref("pageSize", Number(e.target.value));
  });
  document.getElementById("export-data")?.addEventListener("click", () => {
    const data = exportUserData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pajouhnama-my-data.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast(t("settings.exported"));
  });
  document.getElementById("clear-history")?.addEventListener("click", () => {
    removeHistoryOnly();
    toast(t("settings.historyCleared"));
  });
  document.getElementById("delete-all-data")?.addEventListener("click", () => {
    if (confirm(t("settings.deleteAllConfirm"))) {
      deleteAllPersonalData();
      location.reload();
    }
  });
}

export function title() {
  return t("settings.title");
}
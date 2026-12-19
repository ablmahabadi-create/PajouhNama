// Profile page (§25). Optional researcher profile and preferences.
import { t, getLang, bi, num } from "../core/i18n.js";
import { esc, icon } from "../core/dom.js";
import { href } from "../core/router.js";
import { getState } from "../core/store.js";

export function render(route) {
  const L = getLang();
  const p = getState().personal.profile;
  return `
  <section class="profile-page">
    <div class="container">
      <h1>${icon("user", 24)} ${esc(t("profile.title"))}</h1>
      <p class="muted">${esc(t("profile.sub"))}</p>
      <div class="profile-card">
        <div class="avatar">${icon("user", 48)}</div>
        <h2>${esc(p.displayName || t("profile.noName"))}</h2>
        <p class="muted">${esc(p.academicTitle || "")}</p>
        <table class="profile-table">
          <tr><th>${esc(t("profile.degree"))}</th><td>${esc(p.degree || t("common.notSpecified"))}</td></tr>
          <tr><th>${esc(t("profile.careerStage"))}</th><td>${esc(p.careerStage || t("common.notSpecified"))}</td></tr>
          <tr><th>${esc(t("profile.applicantType"))}</th><td>${esc(p.applicantType || t("common.notSpecified"))}</td></tr>
          <tr><th>${esc(t("profile.organization"))}</th><td>${esc(p.organization || t("common.notSpecified"))}</td></tr>
          <tr><th>${esc(t("profile.mainDiscipline"))}</th><td>${esc(p.mainDisciplineId || t("common.notSpecified"))}</td></tr>
          <tr><th>${esc(t("profile.residenceCountry"))}</th><td>${esc(p.residenceCountry || t("common.notSpecified"))}</td></tr>
          <tr><th>${esc(t("profile.nationality"))}</th><td>${esc(p.nationality || t("common.notSpecified"))}</td></tr>
          <tr><th>${esc(t("profile.languages"))}</th><td>${esc((p.languages || []).join("، ") || t("common.notSpecified"))}</td></tr>
        </table>
      </div>
      <div class="form-actions" style="margin-top:var(--sp-6)">
        <a class="btn btn-outline" href="${href("settings")}">${esc(t("profile.editPrefs"))}</a>
      </div>
    </div>
  </section>`;
}

export function title() {
  return t("profile.title");
}
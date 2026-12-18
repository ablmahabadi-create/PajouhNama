// Route registry: maps URL segments to page modules.
import { t } from "../core/i18n.js";
import { esc, icon } from "../core/dom.js";
import { href } from "../core/router.js";
import * as home from "./home.js";

const ROUTES = [
  { re: /^$/, page: home },
];

function placeholder(route) {
  const path = route.segments.join("/");
  return {
    render() {
      return `<div class="container section"><div class="empty-state">${icon("compass", 44)}<h1>${esc(t("common.notAvailable"))}</h1><p>${esc(t("app.name"))} · ${esc(path || "home")}</p><p><a class="btn btn-primary" href="${href("")}">${esc(t("common.goHome"))}</a></p></div></div>`;
    },
  };
}

export function resolvePage(route) {
  for (const r of ROUTES) {
    if (r.re.test(route.segments.join("/"))) return r.page;
  }
  return placeholder(route);
}

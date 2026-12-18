// Route registry: maps URL segments to page modules.
import { t } from "../core/i18n.js";
import { esc, icon } from "../core/dom.js";
import { href } from "../core/router.js";
import * as home from "./home.js";
import * as search from "./search.js";
import * as opportunity from "./opportunity.js";
import * as compare from "./compare.js";
import * as saved from "./saved.js";
import * as folders from "./folders.js";
import * as planner from "./planner.js";
import * as calendar from "./calendar.js";
import * as notifications from "./notifications.js";
import * as profile from "./profile.js";
import * as settings from "./settings.js";
import * as history from "./history.js";
import * as submit from "./submit.js";
import * as suggestLink from "./suggest-link.js";
import * as report from "./report.js";
import * as needs from "./needs.js";
import * as organizations from "./organizations.js";
import * as countries from "./countries.js";
import * as disciplines from "./disciplines.js";
import * as programs from "./programs.js";
import * as about from "./about.js";
import * as help from "./help.js";
import * as faq from "./faq.js";
import * as sources from "./sources.js";
import * as methodology from "./methodology.js";
import * as privacy from "./privacy.js";
import * as terms from "./terms.js";
import * as accessibility from "./accessibility.js";
import * as contact from "./contact.js";
import * as page404 from "./page404.js";

const ROUTES = [
  { re: /^$/, page: home },
  { re: /^search$/, page: search },
  { re: /^opportunity\/.+/, page: opportunity },
  { re: /^compare$/, page: compare },
  { re: /^saved$/, page: saved },
  { re: /^folders$/, page: folders },
  { re: /^planner$/, page: planner },
  { re: /^calendar$/, page: calendar },
  { re: /^notifications$/, page: notifications },
  { re: /^profile$/, page: profile },
  { re: /^settings$/, page: settings },
  { re: /^history$/, page: history },
  { re: /^submit$/, page: submit },
  { re: /^suggest-link$/, page: suggestLink },
  { re: /^report$/, page: report },
  { re: /^needs$/, page: needs },
  { re: /^organizations$/, page: organizations },
  { re: /^countries$/, page: countries },
  { re: /^disciplines$/, page: disciplines },
  { re: /^programs$/, page: programs },
  { re: /^about$/, page: about },
  { re: /^help$/, page: help },
  { re: /^faq$/, page: faq },
  { re: /^sources$/, page: sources },
  { re: /^methodology$/, page: methodology },
  { re: /^privacy$/, page: privacy },
  { re: /^terms$/, page: terms },
  { re: /^accessibility$/, page: accessibility },
  { re: /^contact$/, page: contact },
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
  return page404;
}

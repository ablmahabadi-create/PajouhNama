import {
  archiveExamples,
  localDate,
  shift,
  link,
  statuses,
  tabs,
  calendar,
  columns,
  valid,
  parseBatch,
  download,
} from "./model.js";
import {
  attributes,
  roles,
  languages,
  options,
  accepts,
  presentation,
  stages,
  searchTerms,
} from "./atlas.js";
let extra = {},
  shelf = "latest",
  plans = read("plans", {}),
  recent = read("recent", []);
const $ = (s) => document.querySelector(s),
  dialog = $("dialog");
function read(k, f) {
  try {
    return JSON.parse(localStorage.getItem("pn-" + k)) ?? f;
  } catch {
    return f;
  }
}
function store(k, v) {
  try {
    localStorage.setItem("pn-" + k, JSON.stringify(v));
  } catch {
    notify(t("ذخیره دائمی در دسترس نیست|Persistent storage unavailable"));
  }
}
let en = read("en", false),
  saved = read("saved", []),
  compare = [],
  list = read("list", false),
  page = "home",
  q = "",
  country = "",
  field = "",
  type = "",
  sort = "",
  limit = 6;
const t = (s) => String(s).split("|")[+en] ?? String(s).split("|")[0],
  num = (n) => n.toLocaleString(en ? "en" : "fa"),
  esc = (s) =>
    s
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;");
let bank = "active",
  records = read("records", []),
  watches = read("watches", []),
  reports = read("reports", []),
  notes = read("notes", {}),
  profile = read("profile", {});
const banks = {
  active: "فرصت‌های فعال|Open calls",
  needs: "نیازهای پژوهشی|Research needs",
  archive: "پروژه‌های خاتمه‌یافته|Completed projects",
  history: "فراخوان‌های بسته|Closed calls",
};
const base = opportunities.length + archiveExamples.length;
archiveExamples.forEach(([title, country, field, summary], i) =>
  opportunities.push({
    id: opportunities.length,
    title,
    country,
    field,
    summary,
    days: -365 * (i + 1),
    amount: "اعلام نشده|Undisclosed",
    who: "گروه دانشگاهی|University team",
    type: 0,
    archive: true,
  }),
);
const label = (o) =>
  o.archive ? "پروژه پایان‌یافته|Completed project" : types[o.type];
function refresh() {
  opportunities.length = base;
  opportunities.forEach((o) => (o.date = shift(o.days)));
  records.forEach((r, i) =>
    opportunities.push({
      ...r,
      title: esc(r.title),
      summary: esc(r.summary),
      amount: esc(r.amount),
      who: esc(r.who),
      host: esc(r.host),
      field: +r.field,
      type: +r.type,
      id: base + i,
      days: (Date.parse(r.date) - Date.parse(localDate())) / 86400000,
      local: true,
    }),
  );
  saved = saved.filter((id) => visible(opportunities[id]));
  compare = compare.filter((id) => visible(opportunities[id]));
}
function visible(o) {
  return o && (!o.local || ["published", "closed"].includes(o.status));
}
function category(o) {
  return o.archive
    ? "archive"
    : o.status === "closed" || o.days < 0
      ? "history"
      : o.type === 1
        ? "needs"
        : "active";
}
const host = (o) => o.host || t(sources[o.country][0]);
function dateText(d) {
  return new Intl.DateTimeFormat(en ? "en-GB" : "fa-IR", {
    dateStyle: "medium",
  }).format(new Date(d + "T12:00:00"));
}
const icon = (n, size = 19) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none">${paths[n]}</svg>`;
const flag = (k) => `<img class="flag" src="assets/flags/${k}.png" alt="">`,
  arrow = () => icon(en ? "arrow-right" : "arrow-left");
const button = (action, name, label, active = false) =>
  `<button type="button" class="square ${active ? "active" : ""}" data-a="${action}" title="${t(label)}" aria-label="${t(label)}" ${/save:|pick:|grid|rows/.test(action) ? `aria-pressed="${active}"` : ""}>${icon(name, 21)}</button>`;
const select = (id, values, label, val, symbol) =>
  `<label class="select">${symbol ? icon(symbol) : ""}<select id="${id}" aria-label="${t(label)}">${Object.entries(
    { "": label, ...values },
  )
    .sort(([a], [b]) => (a === "" ? -1 : b === "" ? 1 : 0))
    .map(
      ([k, v]) =>
        `<option value="${k}" ${val === k ? "selected" : ""}>${t(v)}</option>`,
    )
    .join("")}</select>${icon("chevron-down", 16)}</label>`;
let timer;
function notify(s) {
  clearTimeout(timer);
  $("#toast").textContent = s;
  $("#toast").className = "on";
  timer = setTimeout(() => ($("#toast").className = ""), 2600);
}
const brand = () =>
  `<button class="brand" data-a="home"><svg width="42" height="42" viewBox="0 0 44 44" fill="none" aria-hidden="true"><path d="M3 11 21 3l19 8-18 8z" fill="#009586"/><path d="M4 16l17 8v17L5 33z" fill="#123950"/><path d="M25 24 41 16l-1 8-15 7z" fill="#13baa3"/><path d="M25 34l15-7v6l-15 8z" fill="#008c79"/></svg>${t("پژوه‌نما|PajouhNama")}</button>`;
const nav = () =>
  [
    ["home", "خانه|Home"],
    ["all", "کشف فرصت‌ها|Discover"],
    ["planner", "برنامه‌ریز|Planner"],
    ["sources", "منابع پژوهشی|Sources"],
    ["saved", "ذخیره‌شده‌ها|Saved"],
    ["compare", "مقایسه|Compare"],
    ["desk", "میز کار|Workspace"],
  ]
    .map(
      ([k, s]) =>
        `<button data-a="${k}" class="${page === k ? "current" : ""}">${t(s)} ${k === "saved" && saved.length ? num(saved.length) : ""}</button>`,
    )
    .join("");
function header() {
  $("header").innerHTML =
    `<div class="wrap top">${brand()}<nav>${nav()}</nav><div class="actions"><button data-a="lang">${icon("globe")}${en ? "فا" : "EN"}</button><button data-a="submit" class="dark">${icon("plus")}${t("ثبت فرصت|List opportunity")}</button>${button("menu", "menu", "منو|Menu")}</div></div>`;
}
function render() {
  refresh();
  document.documentElement.lang = en ? "en" : "fa";
  document.documentElement.dir = en ? "ltr" : "rtl";
  document.title =
    t("پژوه‌نما |PajouhNama") +
    " · " +
    t("فرصت‌های پژوهشی|Research opportunities");
  document.body.classList.toggle("home", page === "home");
  header();
  $("#hero").innerHTML =
    `<div class="wrap intro"><div class="copy"><div class="eyebrow"><i></i>${t("موتور جست‌وجوی پژوهشی ایران و جهان|Global research directory")}</div><h1>${t("فرصت‌های پژوهشی، |Research opportunities, ")}<em>${t("بدون مرز|without borders")}</em></h1><p>${t("گرنت‌ها، نیازهای پژوهشی و موقعیت‌های پسادکتری را یکجا پیدا کنید.|Explore grants, research needs and postdoctoral positions in one place.")}</p>
<form id="search">${icon("search", 24)}<input type="search" id="keyword" aria-label="${t("کلیدواژه|Keyword")}" value="${esc(q)}" placeholder="${t("موضوع، رشته یا نام سازمان...|Topic, field or institution…")}">${select("country", countries, "همه کشورها|All locations", country, "map-pin")}<button class="primary">${t("جست‌وجو|Search")}${arrow()}</button></form>
<div class="hot">${icon("trending-up", 17)}${t("محبوب:|Popular:")} ${[0, 2, 1].map((i) => `<button data-a="hot:${i}">${t(fields[i])}</button>`).join("")}</div></div><div class="art" aria-hidden="true">${["ca", "de", "ir", "gb"].map((k) => `<div class="pin ${k}">${flag(k)}</div>`).join("")}<div class="orbit"></div></div></div>`;
  const landing =
    page === "home"
      ? presentation({
          t,
          icon,
          arrow,
          flag,
          num,
          opportunities,
          visible,
          category,
          fields,
          countries,
        })
      : {};
  $("#goals").innerHTML = landing.tiles || "";
  $("#explore").innerHTML = landing.explore || "";
  $("#keyword").setAttribute("list", "suggest");
  $("#keyword").insertAdjacentHTML(
    "afterend",
    `<datalist id="suggest">${[...fields, ...types, ...Object.values(countries), ...opportunities.filter(visible).map((o) => o.title)].map((s) => `<option value="${esc(t(s))}"></option>`).join("")}</datalist>`,
  );
  $("footer").innerHTML =
    `<div class="wrap">${brand()}<small>${t("نسخه آزمایشی • داده‌های محلی و نمونه|Preview • Local and sample data")}</small><button data-a="sources">${t("منابع پژوهشی|Sources")}${arrow()}</button></div>`;
  $("#search").onsubmit = (e) => {
    e.preventDefault();
    q = $("#keyword").value.trim();
    page = "all";
    bank = "any";
    limit = 6;
    render();
    window.scrollTo(0, 0);
  };
  results();
}
function norm(s) {
  return s
    .toLowerCase()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\s‌،-]/g, "");
}
function matches(o, query = { bank, page, country, type, field, q, extra }) {
  const { bank, page, country, type, field, q, extra = {} } = query;
  if (
    !visible(o) ||
    !accepts(o, extra) ||
    (bank !== "any" && category(o) !== bank)
  )
    return false;
  const hay = norm(
    [
      `PN${1001 + o.id}`,
      o.title,
      o.summary,
      o.who,
      o.host || sources[o.country].join(" "),
      fields[o.field],
      label(o),
      countries[o.country],
    ].join(" "),
  );
  return (
    (page !== "saved" || saved.includes(o.id)) &&
    (!country || country === o.country) &&
    (!type || (!o.archive && +type === o.type)) &&
    (!field || +field === o.field) &&
    q
      .split(/\s+/)
      .every((w) => searchTerms(norm(w)).some((s) => hay.includes(norm(s))))
  );
}
function logo(k) {
  return `<span aria-hidden="true" class="logo ${k}">${k === "eu" ? flag(k) : k === "ir" ? `<svg viewBox="0 0 52 52" width="44" height="44">${Array.from({ length: 8 }, (_, i) => `<path fill="${i % 2 ? "#0aa9a1" : "#076493"}" transform="rotate(${45 * i} 26 26)" d="M26 1 34 12 26 21 19 13Z"/>`).join("")}<circle cx="26" cy="26" r="5" fill="#096094"/></svg>` : k === "gb" ? icon("graduation-cap", 30) : sources[k][2]}</span>`;
}
const money = (o) => `<bdi>${t(o.amount)}</bdi>`,
  remaining = (o) =>
    o.archive
      ? dateText(o.date)
      : category(o) === "history"
        ? t("بسته|Closed")
        : `${num(o.days)} ${t("روز مانده|days left")}`;
function card(o) {
  let k = o.country;
  return `<article><div class="org">${o.local ? icon("building-2", 30) : logo(k)}<div><b>${host(o)}</b><small>${flag(k)}${t(countries[k])}</small></div>${button("save:" + o.id, "bookmark", saved.includes(o.id) ? "حذف از ذخیره‌ها|Unsave" : "ذخیره|Save", saved.includes(o.id))}</div><h3><button data-a="open:${o.id}">${t(o.title)}</button></h3><div class="tags">${o.local ? `<span>${t("محلی|Local")}</span>` : ""}<span class="tag${o.type}">${t(label(o))}</span><span>${t(fields[o.field])}</span></div><div class="meta"><span>${icon("banknote")}${money(o)}</span><span class="${o.days <= 10 ? "soon" : ""}">${icon("clock-3", 17)}${remaining(o)}</span>${button("pick:" + o.id, "git-compare-arrows", "مقایسه|Compare", compare.includes(o.id))}</div></article>`;
}
function results() {
  const home = page === "home";
  syncAddress();
  let items = opportunities
    .filter((o) =>
      home
        ? visible(o) &&
          ["active", "needs"].includes(category(o)) &&
          (shelf !== "extension" || attributes(o).extension)
        : matches(o),
    )
    .sort((a, b) => (b.local ? b.id + 1 : 0) - (a.local ? a.id + 1 : 0));
  if (home ? shelf === "due" : sort === "due")
    items.sort(
      (a, b) =>
        (a.days < 0 ? Infinity : a.days) - (b.days < 0 ? Infinity : b.days),
    );
  const chips = filterChips();
  $("#banks").innerHTML = `<div class="switches">${Object.entries({
    any: "همه|All",
    ...banks,
  })
    .filter(
      ([k]) =>
        k !== "history" ||
        opportunities.some((o) => visible(o) && category(o) === k),
    )
    .map(
      ([k, v]) =>
        `<button data-a="bank:${k}" aria-pressed="${bank === k}">${t(v)}</button>`,
    )
    .join(
      "",
    )}</div><button data-a="watch">${icon("bookmark", 17)}${t("ذخیره جست‌وجو|Save search")}</button>`;
  $("#tools").innerHTML =
    `<h2>${t(page === "saved" ? "ذخیره‌شده‌ها|Saved opportunities" : banks[bank] || "نتایج جست‌وجو|Search results")}<small aria-live="polite">${num(items.length)}</small></h2><section><button data-a="filter" class="outline">${icon("sliders-horizontal", 17)}${t("فیلترها|Filters")}${field || type ? " •" : ""}</button>${select("sort", { due: "نزدیک‌ترین مهلت|Deadline" }, "جدیدترین|Latest", sort, "arrow-down-wide-narrow")}<div class="view">${button("grid", "layout-grid", "شبکه‌ای|Grid", !list)}${button("rows", "list", "فهرست|List", list)}</div></section>`;
  $("#filters").innerHTML =
    `<small>${t(records.some((r) => ["published", "closed"].includes(r.status)) ? "داده‌های نمونه و محلی|Sample and local data" : "داده‌های نمونه|Sample data")}</small>${
      Object.keys(chips).length
        ? Object.entries(chips)
            .map(
              ([k, s]) =>
                `<button data-a="drop:${k}">${s}${icon("x", 14)}</button>`,
            )
            .join("") + act("reset", "پاک کردن همه|Clear all")
        : ""
    }${act("share", "پیوند جست‌وجو|Share search", "external-link")}`;
  if (home) {
    $("#banks").innerHTML =
      `<div class="heading">${icon("sparkles", 24)}<h2>${t("ویترین فرصت‌ها|Opportunity spotlight")}</h2><button data-a="all">${t("همه فرصت‌ها|View all")}${arrow()}</button></div><div class="switches">${Object.entries(
        {
          latest: "تازه‌ترین‌ها|Latest",
          due: "نزدیک‌ترین مهلت‌ها|Closing soon",
          extension: "تمدیدشده‌ها|Extended",
        },
      )
        .map(
          ([k, v]) =>
            `<button data-a="shelf:${k}" aria-pressed="${shelf === k}">${t(v)}</button>`,
        )
        .join(
          "",
        )}</div><small>${t("داده‌های نمونه و محلی|Sample and local data")} · ${dateText(localDate())}</small>`;
  }
  $("#cards").className = !home && list ? "list" : "";
  $("#cards").innerHTML =
    items
      .slice(0, home ? 3 : limit)
      .map(card)
      .join("") ||
    `<div class="empty">${icon("compass", 42)}<h3>${t(page === "saved" && !saved.length ? "هنوز فرصتی ذخیره نکرده‌اید.|No saved opportunities yet." : "فرصتی با این مشخصات پیدا نشد.|No matching opportunities.")}</h3><button class="primary" data-a="all">${t("نمایش همه فرصت‌ها|View all")}</button></div>`;
  $("#more").innerHTML =
    !home && limit < items.length
      ? `<button class="outline" data-a="more">${t("نمایش فرصت‌های بیشتر|Show more")}${icon("chevron-down")}</button>`
      : "";
  $("aside").innerHTML = compare.length
    ? `<button data-a="compare">${icon("git-compare-arrows")}${t("مقایسه|Compare")} (${num(compare.length)}/۳)</button>${button("clear", "x", "پاک کردن|Clear")}`.replace(
        "/۳",
        "/" + num(3),
      )
    : "";
}
function modal(title, html) {
  dialog.innerHTML = `<div class="modalTitle"><h2 id="title">${t(title)}</h2>${button("close", "x", "بستن|Close")}</div>${html}`;
  dialog.setAttribute("aria-labelledby", "title");
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function details(id) {
  const o = opportunities[id],
    k = o.country;
  recent = [id, ...recent.filter((i) => i !== id)].slice(0, 6);
  store("recent", recent);
  modal(
    "جزئیات فرصت|Opportunity details",
    `<div class="notice">${t(o.local ? "ثبت محلی؛ اعتبار منبع را مستقل بررسی کنید.|Local entry. Verify independently." : "نمونه فرضی؛ لینک زیر به وب‌سایت سازمان می‌رود، نه یک فراخوان واقعی.|Fictional example. The link opens the host website, not a live call.")}</div><h2>${t(o.title)}</h2><p>${t(o.summary)}</p>${[
      ["شناسه|ID", `PN-${1001 + id}`],
      ...factRows(o),
      ["سازمان|Host", host(o)],
      ["کشور|Location", t(countries[k])],
      ["نوع|Type", t(label(o))],
      ["متقاضی|Applicants", t(o.who)],
      ["حمایت مالی|Funding", money(o)],
      [o.archive ? "تاریخ پایان|Completed" : "مهلت|Deadline", dateText(o.date)],
      [
        "آخرین بررسی|Last checked",
        o.checked ? dateText(o.checked) : t("تأیید نشده|Unverified"),
      ],
    ]
      .map(([l, v]) => `<div class="line"><small>${t(l)}</small>${v}</div>`)
      .join(
        "",
      )}<div class="end"><a class="primary" href="${o.local ? esc(link(o.url)) : sources[k][1]}" rel="noopener" target="_blank">${t(o.local ? "لینک ثبت‌شده|Submitted link" : "وب‌سایت سازمان|Host website")}${icon("external-link")}</a>${button("save:" + id, "bookmark", "ذخیره|Save", saved.includes(id))}${button("pick:" + id, "git-compare-arrows", "مقایسه|Compare", compare.includes(id))}</div><div class="end">${["active", "needs"].includes(category(o)) ? act("calendar:" + id, "تقویم|Calendar", "calendar-plus") : ""}${act("plan:" + id, "برنامه‌ریزی اقدام|Plan next step", "clipboard-list")}${act("fit:" + id, "بررسی شرایط|Check fit", "target")}${act("note:" + id, "یادداشت|Note")}${act("report:" + id, "گزارش خطا|Report")}<a class="chip" href="mailto:?subject=${encodeURIComponent((o.local ? "" : t("نمونه: |Demo: ")) + t(o.title))}&amp;body=${encodeURIComponent(t(o.summary) + "\n" + (o.local ? link(o.url) : sources[k][1]))}">${t("اشتراک با ایمیل|Share via email")}</a></div>`,
  );
}
function compareView(diff = false) {
  modal(
    "مقایسه فرصت‌ها|Compare opportunities",
    compare.length < 2
      ? `<p>${icon("git-compare-arrows")} ${t("برای مقایسه، با این نشان در پایین کارت‌ها دو یا سه فرصت را انتخاب کنید.|Use this icon on the cards to select two or three opportunities.")}</p><button class="primary" data-a="close">${t("انتخاب فرصت|Select opportunities")}</button>`
      : `${act(diff ? "compare" : "diff", diff ? "همه ردیف‌ها|Show all rows" : "فقط تفاوت‌ها|Differences only")}<div class="table"><table>${[
          ["عنوان|Title", (o) => t(o.title)],
          ["سازمان|Host", host],
          ["کشور|Location", (o) => t(countries[o.country])],
          ["نوع|Type", (o) => t(label(o))],
          ["حمایت|Funding", money],
          ["متقاضی|Applicants", (o) => t(o.who)],
          ["مهلت|Deadline", remaining],
          ...factRows(opportunities[compare[0]])
            .slice(0, 3)
            .map(([l], i) => [l, (o) => factRows(o)[i][1]]),
          ["پرونده|Details", (o) => act("open:" + o.id, "مشاهده|View")],
          ["", (o) => button("remove:" + o.id, "trash-2", "حذف|Remove")],
        ]
          .filter(
            ([, fn]) =>
              !diff ||
              new Set(compare.map((id) => fn(opportunities[id]))).size > 1,
          )
          .map(
            ([label, fn]) =>
              `<tr><th>${t(label)}</th>${compare.map((id) => `<td>${fn(opportunities[id])}</td>`).join("")}</tr>`,
          )
          .join("")}</table></div>`,
  );
}
function act(key, text, symbol) {
  return `<button type="button" class="chip" data-a="${key}">${symbol ? icon(symbol, 16) : ""}${t(text)}</button>`;
}
function formView(title, body, save, submit, extra = "") {
  modal(
    title,
    `<form id="entry">${body}<div role="alert" id="error"></div><div class="end"><button class="primary" value="ok">${t(save)}</button>${extra}</div></form>`,
  );
  $("#entry").onsubmit = (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    for (const k in data) data[k] = data[k].trim();
    submit(data, e.submitter?.value);
  };
}
function input(k, l, value = "", kind = "text") {
  const attrs = `name="${k}" required maxlength="${kind === "textarea" ? 1500 : 220}"`;
  return `<label>${t(l)}${kind === "textarea" ? `<textarea ${attrs}>${esc(value)}</textarea>` : `<input ${attrs} type="${kind}" value="${esc(value)}" ${kind === "date" ? `min="${localDate()}"` : ""}>`}</label>`;
}
function choice(k, l, values, v) {
  return `<label>${t(l)}<select name="${k}">${Object.entries(values)
    .map(
      ([key, title]) =>
        `<option value="${key}" ${key === v ? "selected" : ""}>${t(title)}</option>`,
    )
    .join("")}</select></label>`;
}
function settings() {
  formView(
    "پروفایل محلی|Local profile",
    input("name", "نام نمایشی|Display name", profile.name) +
      choice(
        "field",
        "حوزه مورد علاقه|Research interest",
        fields,
        profile.field,
      ),
    "ذخیره|Save",
    (data) => {
      profile = data;
      store("profile", data);
      workspace("desk");
    },
  );
}
function memo(id, a) {
  const personal = a === "note";
  formView(
    personal ? "یادداشت شخصی|Personal note" : "گزارش خطا|Report an issue",
    `<p>${t(opportunities[id].title)}</p>` +
      input(
        "message",
        "متن (فقط در این مرورگر)|Text (this browser only)",
        personal ? notes[id] : "",
        "textarea",
      ),
    "ثبت|Save",
    ({ message }) => {
      if (!message) return;
      if (personal) {
        notes[id] = message;
        store("notes", notes);
        workspace("desk");
      } else {
        reports.push({ id, message });
        store("reports", reports);
        workspace("review");
      }
    },
  );
}
function example() {
  return {
    title: "نمونه پژوهش",
    host: "مرکز پژوهش",
    country: "ir",
    type: "0",
    field: "0",
    url: "https://example.org/call",
    date: shift(30),
    amount: "توافقی",
    who: "دانشجویان",
    summary: "نمونه ثبت محلی",
  };
}
function put(row, status, id = records.length) {
  const log = records[id]?.log || [];
  log.push({ status, title: row.title, date: localDate() });
  records[id] = { ...row, log, status };
}
function commit(tab) {
  store("records", records);
  render();
  workspace(tab);
}
function editor(id) {
  const r = records[id] || {};
  const names = [
    "عنوان|Title",
    "سازمان|Host",
    "لینک منبع|Source URL",
    "مهلت میلادی|Deadline",
    "کشور|Country",
    "حوزه|Field",
    "نوع|Type",
    "مبلغ و ارز|Amount and currency",
    "متقاضیان|Applicants",
    "خلاصه|Summary",
  ];
  const choices = { country: countries, type: types, field: fields };
  formView(
    "ثبت و ویرایش فرصت|Opportunity editor",
    `<p>${t("اطلاعات فقط در این مرورگر ذخیره می‌شود.|Entries are only stored in this browser.")}</p><div class="pair">${columns.map((k, i) => (choices[k] ? choice(k, names[i], choices[k], r[k]) : input(k, names[i], r[k], { url: "url", date: "date", summary: "textarea" }[k]))).join("")}</div>`,
    "ارسال برای بررسی|Submit for review",
    (data, action) => {
      if (!valid(data)) {
        $("#error").textContent = t(
          "تمام فیلدها، تاریخ و لینک http یا https را بررسی کنید. نویسهٔ خط عمودی مجاز نیست.|Check fields, date and HTTP(S) URL. Vertical bars are not allowed.",
        );
        return;
      }
      put(data, action === "draft" ? "draft" : "pending", id);
      commit("org");
    },
    '<button class="outline" value="draft">' +
      t("ذخیره پیش‌نویس|Save draft") +
      "</button>",
  );
}
function batch() {
  formView(
    "ورود گروهی|Batch import",
    `<p>${t("آرایه JSON تا ۱۰۰ ردیف، مطابق الگو. همه مقادیر رشته باشند.|Paste a JSON array of up to 100 rows using the template. Use string values.")}</p>${act("template", "دریافت الگو|Download template")}<label>${t("انتخاب فایل JSON یا چسباندن متن|Select a JSON file or paste below")}<input type="file" id="jsonFile" accept="application/json,.json"></label>${input("rows", "JSON", "", "textarea")}`,
    "افزودن به صف بررسی|Import for review",
    ({ rows }) => {
      let data;
      try {
        data = parseBatch(rows);
      } catch (e) {
        $("#error").textContent =
          t("ورودی نامعتبر: |Invalid input: ") + e.message;
        return;
      }
      data.forEach((r) => put(r, "pending"));
      commit("review");
    },
  );
  const area = $("#entry textarea");
  area.maxLength = 500000;
  $("#jsonFile").onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 1000000) {
      $("#error").textContent = t(
        "حداکثر حجم فایل یک مگابایت است.|Maximum file size is 1 MB.",
      );
      return;
    }
    area.value = await file.text();
  };
}
function duplicate(row) {
  return records.findIndex(
    (r) =>
      r !== row && r.status === "published" && link(row.url) === link(r.url),
  );
}
function transition(action, id) {
  const r = records[id],
    idx = duplicate(r);
  if (action === "merge" && idx >= 0) {
    const target = records[idx];
    put(
      {
        ...target,
        summary: [target.summary, r.summary]
          .filter((v, i, a) => a.indexOf(v) === i)
          .join("\n")
          .slice(0, 1500),
      },
      "published",
      idx,
    );
    put({ ...r, mergedInto: idx }, "merged", id);
  } else if (action === "publish") {
    if (!valid(r) || idx >= 0) return;
    put({ ...r, checked: localDate() }, "published", id);
  } else put(r, action === "finish" ? "closed" : "draft", id);
  commit("review");
}
function rowView(r, i, admin) {
  const pending = r.status === "pending",
    dup = duplicate(r);
  let actions = act("log:" + i, "تاریخچه|History");
  if (r.status !== "merged") actions += act("edit:" + i, "ویرایش|Edit");
  if (admin && pending)
    actions +=
      act("return:" + i, "بازگردانی به پیش‌نویس|Return to draft") +
      (dup >= 0
        ? act(
            "merge:" + i,
            "ادغام با شماره " + num(dup + 1) + "|Merge into #" + num(dup + 1),
          )
        : valid(r)
          ? act("publish:" + i, "انتشار محلی|Publish locally", "check")
          : t("مهلت گذشته است|Deadline passed"));
  if (admin && r.status === "published")
    actions += act("finish:" + i, "بستن فراخوان|Close call");
  return `<div class="tile"><small>${num(i + 1)} · ${t(statuses[r.status])} · ${dateText(r.date)}</small><strong>${esc(r.title)}</strong><p>${esc(r.host)} · ${t(fields[r.field])} · ${esc(r.amount)}</p><details><summary>${t("جزئیات|Details")}</summary>${esc(r.summary)}<br>${esc(r.who)}<a href="${esc(link(r.url))}" target="_blank" rel="noopener noreferrer">${esc(r.url)}</a></details><div class="bar">${actions}</div></div>`;
}
function workspace(tab) {
  const admin = tab === "review",
    empty = `<p>${t("هنوز موردی ثبت نشده است.|No entries yet.")}</p>`;
  const entry = (o) =>
    `<div class="tile"><button data-a="open:${o.id}">${t(o.title)} ${arrow()}</button><small>${remaining(o)}</small>${notes[o.id] ? `<p>${esc(notes[o.id])}</p>` : ""}</div>`;
  let html = "";
  if (tab === "desk") {
    const tracked = opportunities
      .filter((o) => visible(o) && (saved.includes(o.id) || notes[o.id]))
      .sort((a, b) => a.days - b.days);
    html = `<div class="bar"><strong>${esc(profile.name || t("پژوهشگر مهمان|Guest researcher"))}</strong>${act("planner", "برنامه‌ریز|Planner", "calendar-days")}${act("profile", "پروفایل|Profile")}${act("export", "خروجی JSON|Export JSON")}</div><div class="panes"><section><h3>${t("ذخیره‌ها و یادداشت‌ها|Saved and annotated")}</h3>${tracked.map(entry).join("") || empty}</section><section><h3>${t("جست‌وجوهای ذخیره‌شده|Saved searches")}</h3>${watches.map((w, i) => `<div class="bar"><button data-a="applyWatch:${i}">${icon("search", 16)}${[esc(w.name || ""), ...Object.values(filterChips(w)), t(banks[w.bank] || "همه|All")].filter(Boolean).join(" · ")}</button>${button("rename:" + i, "file-text", "نام‌گذاری|Rename")}${button("unwatch:" + i, "trash-2", "حذف|Delete")}</div>`).join("") || empty}${
      profile.field
        ? `<h3>${t("پیشنهاد بر اساس حوزه|Matching your interest")}</h3>${opportunities
            .filter(
              (o) =>
                visible(o) &&
                o.field === +profile.field &&
                ["active", "needs"].includes(category(o)),
            )
            .slice(0, 3)
            .map(entry)
            .join("")}`
        : ""
    }</section></div>`;
  } else {
    html = `<div class="bar">${act("submit", "ثبت فرصت|New opportunity", "plus")}${act("batch", "ورود گروهی|Batch import")}${t("در انتظار بررسی|Pending")}: ${num(records.filter((r) => r.status === "pending").length)}</div><h3>${t("فرصت‌های ثبت‌شده|Submissions")}</h3>${
      records
        .map((r, i) => rowView(r, i, admin))
        .reverse()
        .join("") || empty
    }`;
    if (admin)
      html += `<h3>${t("گزارش‌های خطا|Issue reports")}</h3>${reports.map((r, i) => `<div class="tile">${t(opportunities[r.id].title)}<p>${esc(r.message)}</p>${r.done ? t("رسیدگی شد|Resolved") : act("resolve:" + i, "اتمام بررسی|Resolve", "check")}</div>`).join("") || empty}`;
  }
  modal(
    "میز کار|Workspace",
    `<div class="panel"><div class="switches">${Object.entries(tabs)
      .map(
        ([k, v]) =>
          `<button data-a="${k}" aria-pressed="${tab === k}">${t(v)}</button>`,
      )
      .join(
        "",
      )}</div><p>${t("نمایش محلی نقش‌ها؛ داده‌ها فقط در همین مرورگر در دسترس‌اند.|Local role preview. Data is available only in this browser.")}</p>${html}</div>`,
  );
}
document.onchange = (e) => {
  if (e.target.id === "sort") {
    sort = e.target.value;
    results();
  }
  if (e.target.id === "country") {
    country = e.target.value;
    limit = 6;
    results();
  }
};
document.onclick = (e) => {
  const b = e.target.closest("[data-a]");
  if (!b) return;
  const [a, n] = b.dataset.a.split(":"),
    id = +n;
  if (!["save", "pick", "remove"].includes(a)) dialog.close();
  if (advancedAction(a, n, id)) return;
  switch (a) {
    case "lang":
      en = !en;
      store("en", en);
      render();
      break;
    case "menu":
      modal(
        "منو|Menu",
        `<div class="mobileNav">${nav()}<button data-a="submit">${t("ثبت فرصت|List opportunity")}</button></div>`,
      );
      break;
    case "home":
    case "saved":
    case "all":
    case "reset":
    case "hot":
      extra = {};
      sort = "";
      shelf = "latest";
      bank = "any";
      page = a === "home" || a === "saved" ? a : "all";
      country = q = type = "";
      field = a === "hot" ? n : "";
      limit = 6;
      render();
      window.scrollTo(0, 0);
      break;
    case "grid":
    case "rows":
      list = a === "rows";
      store("list", list);
      results();
      break;
    case "more":
      limit += 6;
      results();
      break;
    case "submit":
      editor();
      break;
    case "bank":
      bank = n;
      type = "";
      limit = 6;
      results();
      break;
    case "applyWatch":
      ({ q, country, field, type, bank, extra = {}, sort = "" } = watches[id]);
      extra = { ...extra };
      page = "all";
      limit = 6;
      render();
      $("#results").scrollIntoView();
      break;
    case "watch": {
      q = $("#keyword").value.trim();
      if (q && bank === "active") bank = "any";
      results();
      const w = { q, country, field, type, bank, extra: { ...extra }, sort };
      if (!watches.some((x) => JSON.stringify(w) === JSON.stringify(x)))
        watches.push(w);
      store("watches", watches);
      workspace("desk");
      break;
    }
    case "unwatch":
      watches.splice(id, 1);
      store("watches", watches);
      workspace("desk");
      break;
    case "desk":
    case "org":
    case "review":
      workspace(a);
      break;
    case "calendar":
      calendar(
        opportunities[id],
        (id < base ? t("نمونه: |Demo: ") : "") + t(opportunities[id].title),
      );
      details(id);
      break;
    case "note":
    case "report":
      memo(id, a);
      break;
    case "resolve":
      reports[id].done = true;
      store("reports", reports);
      workspace("review");
      break;
    case "edit":
      editor(id);
      break;
    case "publish":
    case "merge":
    case "finish":
    case "return":
      transition(a, id);
      break;
    case "batch":
      batch();
      break;
    case "template":
      download(
        "example.json",
        JSON.stringify([example()], null, 2),
        "application/json",
      );
      batch();
      break;
    case "log":
      modal(
        "تاریخچه|History",
        records[id].log
          .map(
            (x) =>
              `<p>${dateText(x.date)} · ${t(statuses[x.status])} · ${esc(x.title)}</p>`,
          )
          .join(""),
      );
      break;
    case "profile":
      settings();
      break;
    case "export":
      download(
        "research.json",
        JSON.stringify(
          {
            saved: saved.map((id) => opportunities[id]),
            watches,
            notes,
            plans,
            profile,
            records,
          },
          null,
          2,
        ),
        "application/json",
      );
      workspace("desk");
      break;
    case "filter":
      modal(
        "فیلتر فرصت‌ها|Filter opportunities",
        `<div class="pair refine"><div><p>${t("حوزه تخصصی|Field")}</p>${select("field", fields, "همه حوزه‌ها|All fields", field)}</div><div><p>${t("نوع فرصت|Type")}</p>${select("type", types, "همه فرصت‌ها|All types", type)}</div><div><p>${t("کشور|Location")}</p>${select("location", countries, "همه کشورها|All locations", country)}</div>${Object.entries(
          options,
        )
          .map(
            ([k, [l, v]]) =>
              `<div><p>${t(l)}</p>${select("opt-" + k, v, "همه|Any", extra[k])}</div>`,
          )
          .join(
            "",
          )}<div><p>${t("حداقل مبلغ (با انتخاب ارز)|Minimum (select currency)")}</p><input id="amount" type="number" min="0" value="${esc(extra.min || "")}" placeholder="0"></div></div><div class="end"><button class="primary" data-a="apply">${t("اعمال فیلترها|Apply filters")}</button><button data-a="reset">${t("پاک کردن|Reset")}</button></div>`,
      );
      break;
    case "apply":
      if (+$("#amount").value > 0 && !$("#opt-unit").value) {
        dialog.showModal();
        $("#opt-unit").focus();
        $("#opt-unit").setCustomValidity(
          t("ابتدا واحد پول را انتخاب کنید.|Select a currency first."),
        );
        $("#opt-unit").reportValidity();
        $("#opt-unit").onchange = (e) => e.target.setCustomValidity("");
        break;
      }
      extra = {};
      for (const k in options) {
        const v = $("#opt-" + k).value;
        if (v) extra[k] = v;
      }
      if (+$("#amount").value > 0) extra.min = $("#amount").value;
      q = $("#keyword").value.trim();
      if (page === "home") {
        page = "all";
        bank = "any";
      }
      type = $("#type").value;
      if (type) bank = type === "1" ? "needs" : "active";
      field = $("#field").value;
      country = $("#location").value;
      $("#country").value = country;
      limit = 6;
      render();
      window.scrollTo(0, 0);
      break;
    case "sources":
      modal(
        "منابع پژوهشی|Sources",
        `<p>${t("فهرست پیشنهادی برای بررسی فراخوان‌ها؛ دریافت زنده فعال نیست.|Suggested sources. Live feeds are not connected.")}</p>${[["ir", ["سامانه نان|NAN", "https://nan.ac/challenges"]], ["eu", ["EURAXESS", "https://euraxess.ec.europa.eu/"]], ...Object.entries(sources)].map(([k, s]) => `<a class="line" href="${s[1]}" target="_blank" rel="noopener">${flag(k)}${t(s[0])}${icon("external-link", 16)}</a>`).join("")}`,
      );
      break;
    case "open":
      details(id);
      break;
    case "save":
      saved = saved.includes(id)
        ? saved.filter((i) => i !== id)
        : [...saved, id];
      store("saved", saved);
      header();
      results();
      if (dialog.open) details(id);
      else
        notify(
          t(
            saved.includes(id)
              ? "فرصت ذخیره شد|Opportunity saved"
              : "از ذخیره‌ها حذف شد|Removed from saved",
          ),
        );
      break;
    case "pick":
    case "remove":
      if (compare.length === 3 && !compare.includes(id)) {
        if (dialog.open) dialog.close();
        notify(t("حداکثر سه فرصت انتخاب کنید|Compare up to three"));
        break;
      }
      compare = compare.includes(id)
        ? compare.filter((i) => i !== id)
        : [...compare, id];
      results();
      if (a === "remove") compareView();
      else if (dialog.open) details(id);
      break;
    case "compare":
      compareView();
      break;
    case "clear":
      compare = [];
      results();
      break;
  }
  if (!dialog.open && ["save", "pick", "grid", "rows"].includes(a))
    document
      .querySelector(`[data-a="${b.dataset.a}"]`)
      ?.focus({ preventScroll: true });
};
// Atlas navigation and personal tools
function factRows(o) {
  const v = attributes(o);
  return [
    ["متقاضی|Applicant", v.roles?.map((k) => t(roles[k])).join(" / ") || "—"],
    ["زبان پیشنهاد|Language", t(languages[v.lang] || "—")],
    ["مدت (ماه)|Months", v.duration ? num(v.duration) : "—"],
    ["تمدید (روز)|Extension (days)", v.extension ? num(v.extension) : "—"],
  ];
}
function filterChips(w = { q, field, type, country, extra }) {
  const c = {
    q: esc(w.q || ""),
    field: t(fields[w.field] || ""),
    type: t(types[w.type] || ""),
    country: t(countries[w.country] || ""),
  };
  for (const [k, v] of Object.entries(w.extra || {}))
    c[k] = k === "min" ? "≥ " + num(+v) : t(options[k][1][v]);
  return Object.fromEntries(Object.entries(c).filter(([, v]) => v));
}
function syncAddress() {
  const p = new URLSearchParams();
  if (page === "all")
    for (const [k, v] of Object.entries({
      bank,
      q,
      country,
      field,
      type,
      sort,
      ...extra,
    }))
      if (v) p.set(k, v);
  try {
    history.replaceState(
      null,
      "",
      location.href.split("#")[0] + (p.size ? "#" + p : ""),
    );
  } catch {}
}
function boot() {
  const p = new URLSearchParams(location.hash.slice(1));
  const pick = (k, v) => (Object.hasOwn(v, p.get(k)) ? p.get(k) : "");
  if (p.has("bank")) {
    page = "all";
    bank = pick("bank", banks) || "any";
    q = (p.get("q") || "").slice(0, 250);
    field = pick("field", { ...fields });
    country = pick("country", countries);
    type = pick("type", { ...types });
    sort = pick("sort", { due: 1 });
    for (const k in options) if (pick(k, options[k][1])) extra[k] = p.get(k);
    if (extra.unit && Number(p.get("min")) > 0)
      extra.min = String(Number(p.get("min")));
  }
  render();
}
function planner() {
  const ids = [...new Set([...Object.keys(plans).map(Number), ...saved])]
    .filter((i) => visible(opportunities[i]))
    .sort((a, b) => opportunities[a].days - opportunities[b].days);
  const row = (i) => {
    const o = opportunities[i],
      p = plans[i];
    return `<section class="task"><button data-a="open:${i}"><b>${esc(t(o.title))}</b></button><p>${remaining(o)}</p>${p ? `<strong>${t(stages[p.stage])} · ${dateText(p.date)}</strong><p>${esc(p.task)}</p>${act("unplan:" + i, "حذف برنامه|Remove plan")}` : ""}${act("plan:" + i, "تنظیم برنامه|Edit plan")}</section>`;
  };
  modal(
    "برنامه‌ریز من|My planner",
    `<p>${t("فرصت‌های ذخیره‌شده و برنامه‌ها به ترتیب مهلت|Saved calls and plans by deadline")}</p>${ids.map(row).join("") || act("all", "انتخاب فرصت|Browse calls")}<h3>${t("بازدیدهای اخیر|Recently viewed")}</h3>${
      recent
        .filter((i) => visible(opportunities[i]) && !ids.includes(i))
        .map(row)
        .join("") || "—"
    }`,
  );
}
function advancedAction(a, n, id) {
  const o = opportunities[id];
  switch (a) {
    case "goal":
    case "place":
      page = "all";
      field = q = country = type = sort = "";
      extra = {};
      bank = n === "1" ? "needs" : "active";
      if (a === "place") {
        country = n;
        bank = "any";
      } else if (n === "partner") extra.partner = "yes";
      else type = n;
      break;
    case "drop":
      if (n === "q") q = "";
      else if (n === "country") country = "";
      else if (n === "field") field = "";
      else if (n === "type") type = "";
      else {
        delete extra[n];
        if (n === "unit") delete extra.min;
      }
      break;
    case "shelf":
      shelf = n;
      results();
      return true;
    case "diff":
      compareView(true);
      return true;
    case "planner":
      planner();
      return true;
    case "unplan":
      delete plans[id];
      store("plans", plans);
      planner();
      return true;
    case "plan": {
      const p = plans[id] || {};
      formView(
        "برنامه اقدام|Action plan",
        `<h3>${esc(t(o.title))}</h3>` +
          choice("stage", "وضعیت|Stage", stages, p.stage) +
          input("task", "گام بعدی|Next step", p.task) +
          input(
            "date",
            "تاریخ اقدام|Action date",
            p.date || localDate(),
            "date",
          ),
        "ذخیره|Save",
        (data) => {
          plans[id] = data;
          store("plans", plans);
          planner();
        },
      );
      return true;
    }
    case "fit":
      formView(
        "بررسی اولیه|Preliminary check",
        choice("role", "متقاضی|Applicant", roles) +
          choice("lang", "زبان پیشنهاد|Proposal language", languages),
        "بررسی|Check",
        (x) => {
          const v = attributes(o);
          modal(
            "نتیجه آزمایشی|Sample assessment",
            `<p>${t(!v.roles ? "اطلاعات کافی نیست.|Insufficient data." : accepts(o, x) ? "نوع متقاضی و زبان مطابق نمونه است. این ارزیابی به معنای احراز صلاحیت نیست.|Both sample criteria match. This does not establish eligibility." : "نوع متقاضی یا زبان با نمونه مطابقت ندارد.|Applicant or language differs.")}</p>${act("open:" + id, "جزئیات|Details")}`,
          );
        },
      );
      return true;
    case "rename":
      formView(
        "نام جست‌وجو|Search name",
        input("name", "نام|Name", watches[id].name),
        "ذخیره|Save",
        (d) => {
          watches[id].name = d.name;
          store("watches", watches);
          workspace("desk");
        },
      );
      return true;
    case "share":
      modal(
        "پیوند جست‌وجو|Search link",
        `<p>${t("این پیوند فقط در همان مسیر نصب کار می‌کند. داده‌های محلی منتقل نمی‌شوند.|Requires the same installation path. Local data is not shared.")}</p><input readonly dir="ltr" value="${esc(location.href)}">`,
      );
      $("dialog input").select();
      return true;
    case "policy":
      modal(
        "مرور و حریم خصوصی|Review and privacy",
        `<p>${t("اطلاعات در همین مرورگر ذخیره می‌شود. نقش‌ها نمایشی هستند. داده حساس وارد نکنید. انتشار محلی پس از تأیید در میز مدیریت انجام می‌شود و اعتبار رسمی ندارد.|Browser-only storage and simulated roles. Do not enter sensitive data. Local review and publishing do not imply official verification.")}</p>`,
      );
      return true;
    default:
      return false;
  }
  limit = 6;
  render();
  window.scrollTo(0, 0);
  return true;
}
boot();

// Explicit attributes for the fictional examples only. Never infer eligibility from a country.
export const roles = {
  individual: "فردی|Individual",
  team: "تیم دانشگاهی|Academic team",
  company: "شرکت|Company",
  student: "دانشجو|Student",
  consortium: "کنسرسیوم|Consortium",
};
export const languages = { fa: "فارسی|Persian", en: "انگلیسی|English" };
export const currency = {
  EUR: "یورو|Euro",
  GBP: "پوند|Pound",
  IRT: "تومان|Toman",
  CHF: "فرانک سوئیس|Swiss franc",
  CAD: "دلار کانادا|Canadian dollar",
  AUD: "دلار استرالیا|Australian dollar",
  JPY: "ین|Yen",
};
const facts = [
  ["team", "EUR", 250000, 24, true],
  ["individual company", "IRT", 800000000, 12, false],
  ["individual", "GBP", 48000, 18, false],
  ["team", "EUR", 75000, 12, true],
  ["student", "CHF", 22000, 12, false],
  ["individual", "CAD", 62000, 24, false],
  ["team", "AUD", 95000, 18, true],
  ["student", "EUR", 18000, 9, false],
  ["individual", "JPY", 4200000, 24, false],
  ["individual", "IRT", 320000000, 12, false],
  ["consortium", "EUR", 160000, 18, true],
  ["student", "GBP", 17000, 12, false],
];
export function attributes(o) {
  if (o.local || o.archive || !facts[o.id]) return {};
  const [role, unit, value, duration, partner] = facts[o.id];
  return {
    roles: role.split(" "),
    unit,
    value,
    duration,
    partner,
    lang: o.country === "ir" ? "fa" : "en",
    extension: [0, 4, 9].includes(o.id) ? 7 : 0,
  };
}
export const options = {
  scope: [
    "دامنه جغرافیایی|Region",
    { ir: "ایران|Iran", abroad: "خارج از ایران|Outside Iran" },
  ],
  role: ["نوع متقاضی|Applicant", roles],
  lang: ["زبان پیشنهاد|Proposal language", languages],
  due: [
    "زمان باقی‌مانده|Time left",
    {
      7: "تا یک هفته|Within a week",
      14: "تا دو هفته|Within two weeks",
      30: "تا یک ماه|Within 30 days",
    },
  ],
  partner: [
    "نقش در پروژه|Project role",
    { yes: "امکان مشارکت|Partners accepted" },
  ],
  unit: ["واحد پول|Currency", currency],
  origin: [
    "نوع داده|Data source",
    { sample: "نمونه|Sample", local: "محلی|Local" },
  ],
  extended: ["وضعیت مهلت|Deadline status", { yes: "تمدیدشده|Extended" }],
};
export function accepts(o, x) {
  const v = attributes(o);
  return (
    (!x.scope || (x.scope === "ir") === (o.country === "ir")) &&
    (!x.role || v.roles?.includes(x.role)) &&
    (!x.lang || x.lang === v.lang) &&
    (!x.due || (o.days >= 0 && o.days <= +x.due && o.status !== "closed")) &&
    (!x.partner || v.partner) &&
    (!x.unit || x.unit === v.unit) &&
    (!x.min || v.value >= +x.min) &&
    (!x.origin || (x.origin === "local") === !!o.local) &&
    (!x.extended || v.extension > 0)
  );
}
export function presentation({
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
}) {
  const goals = [
    [
      "circle-dollar-sign",
      "تأمین مالی ایده|Fund my idea",
      "گرنت‌های پژوهشی|Research grants",
      "0",
    ],
    [
      "briefcase-business",
      "اجرای پروژه|Take on a project",
      "نیازهای پژوهشی|Research needs",
      "1",
    ],
    [
      "graduation-cap",
      "حمایت پایان‌نامه|Fund my thesis",
      "ارشد و دکتری|Master’s & PhD",
      "3",
    ],
    [
      "handshake",
      "همکاری پژوهشی|Collaborate",
      "پذیرش شریک|Partner opportunities",
      "partner",
    ],
  ];
  const tiles = goals
    .map(
      ([symbol, text, caption, key], i) =>
        `<button class="pathway c${i}" data-a="goal:${key}"><i>${icon(symbol, 26)}</i><span><b>${t(text)}</b><small>${t(caption)}</small></span>${arrow()}</button>`,
    )
    .join("");
  const open = opportunities.filter(
    (o) => visible(o) && ["active", "needs"].includes(category(o)),
  );
  const section = (symbol, s, action, label) =>
    `<div class="heading">${icon(symbol, 24)}<h2>${t(s)}</h2><button data-a="${action}">${t(label)}${arrow()}</button></div>`;
  const explore =
    section(
      "layers",
      "کاوش در رشته‌ها|Browse disciplines",
      "filter",
      "فیلتر پیشرفته|Advanced filters",
    ) +
    `<div class="subjects">${fields.map((f, i) => `<button class="c${i}" data-a="hot:${i}"><i>${icon(["brain-circuit", "zap", "heart-pulse", "book-open", "leaf", "cog"][i], 28)}</i><b>${t(f)}</b><small>${num(open.filter((o) => o.field === i).length)} ${t("فرصت باز|open")}</small></button>`).join("")}</div>` +
    section(
      "earth",
      "پژوهش در جهان|Research worldwide",
      "sources",
      "حامیان و منابع|Hosts & sources",
    ) +
    `<div class="places">${Object.entries(countries)
      .map(
        ([k, v]) =>
          `<button data-a="place:${k}">${flag(k)}${t(v)}<small>${num(open.filter((o) => o.country === k).length)}</small>${arrow()}</button>`,
      )
      .join(
        "",
      )}</div><div class="invite">${icon("bell", 38)}<div><h2>${t("دیده‌بان شخصی پژوهش|Personal research watch")}</h2>${t("جست‌وجوها را ذخیره کنید و مهلت‌های نزدیک را در همین مرورگر ببینید.|Save searches and review upcoming deadlines in this browser.")}</div><button data-a="planner" class="primary">${t("برنامه‌ریز من|My planner")}${arrow()}</button></div><div class="about"><div><h3>${t("اطلاعات از کجا می‌آیند؟|Where does the data come from?")}</h3><p>${t("برای تمرین جست‌وجو از نمونه‌های فرضی استفاده شده است. سازمان‌ها می‌توانند اطلاعات را به‌صورت تکی یا گروهی در مرورگر ثبت و بازبینی کنند.|Explore fictional examples or review submissions entered manually or in batches on this device.")}</p></div><button class="outline" data-a="policy">${t("روش بررسی و حریم خصوصی|Review & privacy")}${arrow()}</button></div>`;
  return { tiles, explore };
}
export const stages = [
  "در حال بررسی|Considering",
  "آماده‌سازی مدارک|Preparing",
  "ارسال شده|Submitted",
  "پذیرفته شده|Accepted",
  "عدم پذیرش|Declined",
];
export function searchTerms(w) {
  const groups = [
    ["ai", "هوشمصنوعی", "artificialintelligence"],
    ["پسا‌دکتری", "پستداک", "postdoc"],
    ["گرنت", "grant", "کمکهزینه"],
    ["پایاننامه", "thesis"],
    ["علومپزشکی", "پزشکی", "medicine", "medical"],
    ["یادگیریماشین", "machinelearning", "ml"],
  ];
  return groups.find((g) => g.includes(w)) || [w];
}

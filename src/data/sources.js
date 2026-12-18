// Real source portals are listed as CANDIDATES for future review only.
// Nothing is connected, crawled or mirrored in this phase.
// Each entry follows the source model in master prompt §39.
const S = (id, shortName, name, owner, country, lang, homepage, listingUrl, dataCategory, opts = {}) => ({
  id,
  shortName,
  name,
  owner,
  country,
  lang,
  homepage,
  listingUrl,
  dataCategory,
  opportunityTypes: opts.opportunityTypes || [],
  amendmentPath: opts.amendmentPath || "",
  allowedAccessMethod: opts.allowedAccessMethod || "not-determined",
  licenseStatus: opts.licenseStatus || "candidate",
  licenseDoc: opts.licenseDoc || "",
  limitations: opts.limitations || { fa: "شرایط استفاده و مجوز بازنشر بررسی نشده است.", en: "Terms of use and reuse permission have not been reviewed." },
  lastTermsChecked: opts.lastTermsChecked || "",
  coverageStatus: opts.coverageStatus || "candidate",
  lastSuccessfulCheck: opts.lastSuccessfulCheck || "",
  lastError: opts.lastError || "",
  altMethod: opts.altMethod || "",
  monitoringPlan: opts.monitoringPlan || { fa: "بررسی دستی در مرحله بعدی توسعه.", en: "Manual review in a later development phase." },
  description: opts.description || { fa: "منبع نامزد بررسی؛ هیچ اتصال زنده‌ای فعال نیست.", en: "Candidate source for review; no live connection is active." },
  status: opts.status || "candidate",
});

export const sources = [
  // ---- Iran ----
  S("src-nan", "NAN", { fa: "سامانه نان", en: "NAN System" }, { fa: "سامانه نان", en: "NAN System" }, "ir", "fa", "https://nan.ac/", "https://nan.ac/challenges", "research-needs", {
    opportunityTypes: ["custom-project", "research-need", "rfp"],
    limitations: { fa: "شرایط استفاده (nan.ac/sla) باید بررسی شود؛ دریافت زنده فعال نیست.", en: "Terms of use (nan.ac/sla) need review; no live feed is active." },
    description: { fa: "سامانه ملی نیازها و چالش‌های پژوهشی؛ نامزد اصلی نیازهای پژوهشی ایران.", en: "National needs and research challenges portal; main candidate for Iranian research needs." },
    altMethod: "بررسی دستی صفحه جزئیات هر نیاز",
  }),
  S("src-nan-challenges", "NAN Challenges", { fa: "فهرست نیازهای سامانه نان", en: "NAN Research Needs List" }, { fa: "سامانه نان", en: "NAN System" }, "ir", "fa", "https://nan.ac/", "https://nan.ac/challenges", "research-needs", {
    limitations: { fa: "فقط فهرست نامزد؛ محتوای هر نیاز باید از صفحه رسمی آن بررسی شود.", en: "Candidate listing only; each need must be checked on its official page." },
    description: { fa: "فهرست عمومی نیازهای پژوهشی؛ نمونه صفحه جزئیات: nan.ac/challenges/221469.", en: "Public list of research needs; sample detail page: nan.ac/challenges/221469." },
  }),
  S("src-nan-sla", "NAN SLA", { fa: "شرایط استفاده نان", en: "NAN Terms of Use" }, { fa: "سامانه نان", en: "NAN System" }, "ir", "fa", "https://nan.ac/sla", "", "legal", {
    licenseStatus: "needs-review", status: "needs-license",
    description: { fa: "سند شرایط استفاده؛ مبنای تعیین مجوز استفاده و بازنشر.", en: "Terms-of-use document; basis for deciding reuse permission." },
  }),
  S("src-sate", "SATE", { fa: "سامانه ساتع", en: "SATE System" }, { fa: "وزارت علوم، تحقیقات و فناوری", en: "Ministry of Science, Research and Technology" }, "ir", "fa", "https://sate.atf.gov.ir/", "https://sate.atf.gov.ir/", "funding-calls", {
    opportunityTypes: ["grant", "custom-project"], status: "candidate",
    limitations: { fa: "دسترسی و مجوز استفاده باید بررسی شود.", en: "Access and reuse permission need review." },
  }),
  S("src-insf", "INSF", { fa: "بنیاد ملی علم ایران", en: "Iran National Science Foundation" }, { fa: "بنیاد ملی علم ایران", en: "Iran National Science Foundation" }, "ir", "fa", "https://insf.org/", "https://insf.org/", "funding-calls", {
    opportunityTypes: ["grant", "thesis", "postdoc"],
  }),
  S("src-inif", "INIF", { fa: "صندوق نوآوری و شکوفایی", en: "Innovation and Prosperity Fund" }, { fa: "صندوق نوآوری و شکوفایی", en: "Innovation and Prosperity Fund" }, "ir", "fa", "https://inif.ir/", "https://inif.ir/", "funding-calls", {
    opportunityTypes: ["grant", "innovation-challenge", "research-contract"],
  }),
  S("src-ir-univ-offices", "University Offices", { fa: "معاونت‌های پژوهشی دانشگاه‌ها", en: "University Research Offices" }, { fa: "دانشگاه‌های ایران", en: "Iranian universities" }, "ir", "fa", "https://example.org/pajouhnama/sources/university-offices", "", "funding-calls", {
    limitations: { fa: "منبع عمومی برای شناسایی اعلان‌های داخلی دانشگاه‌ها؛ وب‌سایت هر دانشگاه جداگانه است.", en: "General candidate for internal university notices; each university has its own website." },
  }),
  S("src-ir-institutes", "Research Institutes", { fa: "پژوهشگاه‌ها", en: "Research Institutes" }, { fa: "پژوهشگاه‌های ایران", en: "Iranian research institutes" }, "ir", "fa", "https://example.org/pajouhnama/sources/institutes", "", "funding-calls", {
    limitations: { fa: "فهرست نامزد؛ هر پژوهشگاه صفحه فراخوان مستقل دارد.", en: "Candidate list; each institute publishes calls on its own site." },
  }),
  S("src-ir-ministries", "Ministries", { fa: "وزارتخانه‌ها", en: "Ministries" }, { fa: "وزارتخانه‌های ایران", en: "Iranian ministries" }, "ir", "fa", "https://example.org/pajouhnama/sources/ministries", "", "research-needs", {
    limitations: { fa: "نیازهای پژوهشی دستگاه‌های اجرایی؛ دسترسی یکپارچه وجود ندارد.", en: "Executive-agency research needs; no unified access point." },
  }),
  S("src-ir-municipalities", "Municipalities", { fa: "شهرداری‌ها", en: "Municipalities" }, { fa: "شهرداری‌های ایران", en: "Iranian municipalities" }, "ir", "fa", "https://example.org/pajouhnama/sources/municipalities", "", "research-needs", {
    limitations: { fa: "اعلان‌های پژوهشی شهری پراکنده‌اند.", en: "Municipal research calls are scattered." },
  }),
  S("src-ir-companies", "Commissioning Companies", { fa: "سازمان‌ها و شرکت‌های سفارش‌دهنده", en: "Commissioning Organizations and Companies" }, { fa: "سازمان‌ها و شرکت‌ها", en: "Organizations and companies" }, "ir", "fa", "https://example.org/pajouhnama/sources/commissioners", "", "research-needs", {
    limitations: { fa: "نیازمند بررسی موردی هر سازمان.", en: "Requires case-by-case review per organization." },
  }),
  S("src-ir-ut", "University of Tehran", { fa: "دانشگاه تهران", en: "University of Tehran" }, { fa: "دانشگاه تهران", en: "University of Tehran" }, "ir", "fa", "https://ut.ac.ir/", "https://ut.ac.ir/", "discovery-only", {
    limitations: { fa: "نمونه منبع کشف اولیه؛ مرجع نهایی نیست و اتصال زنده ندارد.", en: "Sample discovery source; not the final authority and not connected." },
  }),
  S("src-ir-usc", "University of Science and Culture", { fa: "دانشگاه علم و فرهنگ", en: "University of Science and Culture" }, { fa: "دانشگاه علم و فرهنگ", en: "University of Science and Culture" }, "ir", "fa", "https://usc.ac.ir/", "https://usc.ac.ir/", "discovery-only", {
    limitations: { fa: "نمونه منبع کشف اولیه؛ مرجع نهایی نیست.", en: "Sample discovery source; not the final authority." },
  }),
  // ---- International ----
  S("src-eu-portal", "EU Funding & Tenders", { fa: "درگاه تأمین مالی و مناقصات اتحادیه اروپا", en: "EU Funding & Tenders Portal" }, { fa: "کمیسیون اروپا", en: "European Commission" }, "eu", "en", "https://ec.europa.eu/info/funding-tenders/opportunities/portal/", "https://ec.europa.eu/info/funding-tenders/opportunities/portal/", "funding-calls", {
    opportunityTypes: ["grant", "rfp", "postdoc", "consortium"], status: "candidate",
    limitations: { fa: "شرایط استفاده و مجوز بازنشر باید بررسی شود؛ اتصال زنده فعال نیست.", en: "Terms and reuse permission need review; no live connection is active." },
  }),
  S("src-cordis", "CORDIS", { fa: "کوردیس (آرشیو پروژه‌های اتحادیه اروپا)", en: "CORDIS" }, { fa: "اتحادیه اروپا", en: "European Union" }, "eu", "en", "https://cordis.europa.eu/", "https://cordis.europa.eu/", "funded-projects", {
    limitations: { fa: "آرشیو طرح‌های تأمین‌شده؛ با فراخوان‌های باز مخلوط نمی‌شود.", en: "Archive of funded projects; never mixed with open calls." },
  }),
  S("src-grants-gov", "Grants.gov", { fa: "گرنتس دات‌گاو", en: "Grants.gov" }, { fa: "دولت آمریکا", en: "US Government" }, "us", "en", "https://www.grants.gov/", "https://www.grants.gov/", "funding-calls", {
    opportunityTypes: ["grant", "rfp"],
  }),
  S("src-nih-reporter", "NIH RePORTER", { fa: "آرشیو پروژه‌های NIH", en: "NIH RePORTER" }, { fa: "مؤسسه ملی سلامت آمریکا", en: "US National Institutes of Health" }, "us", "en", "https://reporter.nih.gov/", "https://reporter.nih.gov/", "funded-projects", {
    limitations: { fa: "آرشیو سوابق پژوهشی؛ منبع فراخوان باز نیست.", en: "Research-records archive; not an open-call source." },
  }),
  S("src-ukri", "UKRI", { fa: "شورای پژوهش بریتانیا", en: "UK Research and Innovation" }, { fa: "UKRI", en: "UKRI" }, "gb", "en", "https://www.ukri.org/opportunity/", "https://www.ukri.org/opportunity/", "funding-calls", {
    opportunityTypes: ["grant", "fellowship", "research-contract"],
  }),
  S("src-euraxess", "EURAXESS", { fa: "یوراکسِس", en: "EURAXESS" }, { fa: "کمیسیون اروپا", en: "European Commission" }, "eu", "en", "https://euraxess.ec.europa.eu/", "https://euraxess.ec.europa.eu/", "research-positions", {
    opportunityTypes: ["postdoc", "phd-position", "fellowship"],
    limitations: { fa: "آگهی‌های شغلی عادی از فرصت‌های دارای پروژه مشخص جدا می‌شوند.", en: "Ordinary job ads are separated from project-specific research positions." },
  }),
  S("src-wellcome", "Wellcome", { fa: "بنیاد ولکام", en: "Wellcome" }, { fa: "Wellcome", en: "Wellcome" }, "gb", "en", "https://wellcome.org/", "https://wellcome.org/", "funding-calls", {
    opportunityTypes: ["grant", "fellowship"],
  }),
  S("src-idrc", "IDRC", { fa: "مرکز پژوهش‌های توسعه بین‌المللی کانادا", en: "IDRC" }, { fa: "IDRC", en: "IDRC" }, "ca", "en", "https://idrc-crdi.ca/", "https://idrc-crdi.ca/", "funding-calls", {
    opportunityTypes: ["grant", "research-contract"],
  }),
  S("src-jsps", "JSPS", { fa: "انجمن پیشبرد علم ژاپن", en: "JSPS" }, { fa: "JSPS", en: "JSPS" }, "jp", "en", "https://www.jsps.go.jp/", "https://www.jsps.go.jp/", "funding-calls", {
    opportunityTypes: ["fellowship", "postdoc", "grant"],
  }),
  S("src-arc", "Australian Research Council", { fa: "شورای پژوهش استرالیا", en: "Australian Research Council" }, { fa: "Australian Research Council", en: "Australian Research Council" }, "au", "en", "https://www.arc.gov.au/", "https://www.arc.gov.au/", "funding-calls", {
    opportunityTypes: ["grant", "fellowship"],
  }),
  S("src-nrf-za", "NRF South Africa", { fa: "بنیاد ملی پژوهش آفریقای جنوبی", en: "National Research Foundation South Africa" }, { fa: "NRF South Africa", en: "NRF South Africa" }, "za", "en", "https://www.nrf.ac.za/", "https://www.nrf.ac.za/", "funding-calls", {
    opportunityTypes: ["grant", "postdoc"],
  }),
  S("src-local-submission", "Local Submissions", { fa: "پیشنهادهای ثبت‌شده محلی", en: "Local Submissions" }, { fa: "کاربران پژوه‌نما", en: "PajouhNama users" }, "ir", "fa", "https://example.org/pajouhnama/sources/local", "", "user-submission", {
    limitations: { fa: "پیشنهاد کاربران بدون تأیید تحریریه، فرصت عمومی نیست.", en: "User suggestions are not public opportunities before editorial approval." },
  }),
  S("src-aggregator-demo", "Demo Aggregator", { fa: "بازنشر نمونه (آزمایشی)", en: "Demo Aggregator (test)" }, { fa: "نمونه ساختگی", en: "Fictional sample" }, "eu", "en", "https://example.org/pajouhnama/sources/aggregator", "", "aggregator", {
    limitations: { fa: "فقط برای آزمون حذف تکرار؛ منبع واقعی نیست.", en: "Used only to test deduplication; not a real source." },
    status: "unavailable",
  }),
];

export const sourceById = Object.fromEntries(sources.map((s) => [s.id, s]));

export const SOURCE_STATUS = {
  candidate: { fa: "نامزد بررسی", en: "Candidate for review" },
  reviewing: { fa: "در حال بررسی", en: "Under review" },
  active: { fa: "فعال (فقط با تأیید واقعی)", en: "Active (only after real approval)" },
  paused: { fa: "متوقف", en: "Paused" },
  unavailable: { fa: "در دسترس نیست", en: "Unavailable" },
  "needs-license": { fa: "نیازمند مجوز", en: "Needs permission" },
  limited: { fa: "پوشش محدود", en: "Limited coverage" },
  unknown: { fa: "اطلاعات نامعلوم", en: "Unknown" },
};

export const DATA_CATEGORIES = {
  "funding-calls": { fa: "فراخوان‌های حمایت مالی", en: "Funding calls" },
  "research-needs": { fa: "نیازهای پژوهشی", en: "Research needs" },
  "funded-projects": { fa: "آرشیو طرح‌های تأمین‌شده", en: "Funded-projects archive" },
  "research-positions": { fa: "موقعیت‌های پژوهشی", en: "Research positions" },
  "discovery-only": { fa: "فقط کشف اولیه", en: "Discovery only" },
  "user-submission": { fa: "پیشنهاد کاربران", en: "User submissions" },
  aggregator: { fa: "بازنشر / تجمیع", en: "Aggregator" },
  legal: { fa: "سند حقوقی", en: "Legal document" },
};

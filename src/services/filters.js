// Filter registry: labels + predicates for every filter group (§15).
// Multi-select within a group is OR; independent groups are AND.
import { OPPORTUNITY_TYPES, SUPPORT_TYPES, APPLICANT_TYPES, CAREER_STAGES, ELIGIBLE_ROLES, LANGUAGES, LANGUAGE_AVAILABILITY, RESEARCH_TYPES, ACCEPTANCE_STATUS, VALIDITY_STATUS, SOURCE_ACCESS, PERSONAL_STATUS } from "../data/catalogs.js";
import { countries, REGIONS, regionForCountry } from "../data/countries.js";
import { topDisciplines, childrenOf } from "../data/disciplines.js";
import { organizations } from "../data/organizations.js";
import { sources, SOURCE_STATUS } from "../data/sources.js";
import { comparableAmount, fundingSummary } from "../core/money.js";
import { daysUntil } from "../core/date.js";

const L = (fa, en) => ({ fa, en });
const countryOptions = Object.fromEntries(countries.map((c) => [c.code, L(c.fa, c.en)]));
const disciplineOptions = {};
for (const d of topDisciplines) {
  disciplineOptions[d.id] = L(d.fa, `${d.en} (all subfields)`);
  for (const c of childrenOf(d.id)) disciplineOptions[c.id] = L(c.fa, c.en);
}
const orgOptions = Object.fromEntries(organizations.map((o) => [o.id, { fa: o.fa, en: o.en }]));
const sourceOptions = Object.fromEntries(sources.map((s) => [s.id, { fa: s.name.fa, en: s.name.en }]));
const sourceAccessOptions = {
  available: L("در دسترس", "Available"),
  unavailable: L("در دسترس نیست", "Unavailable"),
  broken: L("لینک خراب", "Broken link"),
  unknown: L("نامشخص", "Unknown"),
};
const yesNo = {
  yes: L("بله", "Yes"),
  no: L("خیر", "No"),
};
const iranParticipationOptions = {
  allowed: L("مجاز", "Allowed"),
  not_allowed: L("غیرمجاز", "Not allowed"),
  via_partner: L("از طریق شریک", "Via partner"),
  scientific_only: L("فقط مشارکت علمی", "Scientific participation only"),
  unknown: L("نامشخص", "Unknown"),
};
const iranExecutionOptions = {
  allowed: L("مجاز", "Allowed"),
  not_allowed: L("غیرمجاز", "Not allowed"),
  unknown: L("نامشخص", "Unknown"),
};
const triOptions = {
  yes: L("بله", "Yes"),
  no: L("خیر", "No"),
  unknown: L("نامشخص", "Unknown"),
};
const collabOptions = {
  none: L("بدون الزام همکاری", "No collaboration required"),
  university_required: L("نیاز به دانشگاه", "University required"),
  host_required: L("نیاز به میزبان", "Host required"),
  research_partner_required: L("نیاز به شریک پژوهشی", "Research partner required"),
  industry_partner_required: L("نیاز به شریک صنعتی", "Industry partner required"),
  international_partner_required: L("نیاز به مشارکت بین‌المللی", "International partner required"),
  consortium_required: L("نیاز به کنسرسیوم", "Consortium required"),
  institutional_approval: L("نیاز به تأیید سازمان", "Institutional approval required"),
  foreign_collab_allowed: L("امکان همکاری خارجی", "Foreign collaboration allowed"),
};
const durationOptions = {
  lt3: L("کمتر از ۳ ماه", "Under 3 months"),
  "3-6": L("۳ تا ۶ ماه", "3–6 months"),
  "6-12": L("۶ تا ۱۲ ماه", "6–12 months"),
  "12-24": L("۱۲ تا ۲۴ ماه", "12–24 months"),
  "24-36": L("۲۴ تا ۳۶ ماه", "24–36 months"),
  gt36: L("بیش از ۳۶ ماه", "Over 36 months"),
  unknown: L("اعلام نشده", "Not stated"),
};
const freshnessOptions = {
  today: L("امروز", "Today"),
  "24h": L("۲۴ ساعت گذشته", "Last 24 hours"),
  "7d": L("۷ روز گذشته", "Last 7 days"),
  "30d": L("۳۰ روز گذشته", "Last 30 days"),
  "90d": L("۹۰ روز گذشته", "Last 90 days"),
  updated: L("اخیراً به‌روزشده", "Recently updated"),
  reviewed: L("اخیراً بررسی‌شده", "Recently reviewed"),
};
const coFundingOptions = {
  required: L("الزام آورده", "Co-funding required"),
  not_required: L("بدون الزام آورده", "No co-funding required"),
  unknown: L("اعلام‌نشده", "Not stated"),
};
const accessOptions = {
  available: L("در دسترس", "Available"),
  unavailable: L("در دسترس نیست", "Unavailable"),
  unknown: L("نامشخص", "Unknown"),
};

export const FILTER_GROUPS = [
  {
    key: "collection", label: L("نوع مجموعه", "Collection"), single: true,
    options: {
      all: L("همه موارد", "All items"), open: L("فرصت‌های باز", "Open calls"), needs: L("نیازهای پژوهشی", "Research needs"),
      upcoming: L("فراخوان‌های آتی", "Upcoming"), rolling: L("فراخوان‌های مستمر", "Rolling"), closed: L("فراخوان‌های بسته", "Closed calls"),
      archive: L("آرشیو طرح‌های تأمین‌شده", "Funded-projects archive"),
    },
    test: (r, v) => v.includes("all") || v.includes(r.collection),
  },
  { key: "types", label: L("نوع فرصت", "Opportunity type"), options: OPPORTUNITY_TYPES, test: (r, v) => v.includes(r.opportunityType) },
  {
    key: "disciplines", label: L("رشته و حوزه پژوهشی", "Discipline"), options: disciplineOptions,
    test: (r, v) => {
      const ids = [r.primaryDiscipline, ...(r.secondaryDisciplines || []), ...(r.subDisciplines || [])];
      return v.some((x) => ids.includes(x));
    },
  },
  { key: "supportTypes", label: L("نوع حمایت", "Support type"), options: SUPPORT_TYPES, test: (r, v) => v.includes(r.supportType) },
  { key: "applicantTypes", label: L("نوع متقاضی", "Applicant type"), options: APPLICANT_TYPES, test: (r, v) => v.some((x) => (r.eligibleApplicantTypes || []).includes(x)) },
  { key: "careerStages", label: L("مرحله شغلی و تحصیلی", "Career / academic stage"), options: CAREER_STAGES, test: (r, v) => v.some((x) => (r.careerStages || []).includes(x) || (r.academicDegrees || []).includes(x)) },
  { key: "roles", label: L("نقش مجاز پژوهشگر", "Eligible role"), options: ELIGIBLE_ROLES, test: (r, v) => v.some((x) => (r.eligibleRoles || []).includes(x)) },
  { key: "sponsorCountries", label: L("کشور حامی", "Sponsor country"), options: countryOptions, test: (r, v) => v.includes(r.country) },
  { key: "hostCountries", label: L("کشور میزبان", "Host country"), options: countryOptions, test: (r, v) => v.some((x) => (r.hostCountries || []).includes(x)) },
  { key: "applicantCountries", label: L("کشورهای مجاز متقاضی", "Eligible applicant country"), options: countryOptions, test: (r, v) => v.some((x) => (r.eligibleApplicantCountries || []).includes(x)) },
  { key: "projectCountries", label: L("کشور محل اجرای پروژه", "Project execution country"), options: countryOptions, test: (r, v) => v.some((x) => (r.eligibleProjectCountries || []).includes(x)) },
  { key: "residenceCountries", label: L("اقامت مجاز", "Eligible residence"), options: countryOptions, test: (r, v) => v.some((x) => (r.eligibleResidence || []).includes(x)) },
  { key: "nationalities", label: L("تابعیت مجاز", "Eligible nationality"), options: countryOptions, test: (r, v) => v.some((x) => (r.eligibleNationalities || []).includes(x)) },
  { key: "regions", label: L("منطقه جغرافیایی", "Region"), options: REGIONS, test: (r, v) => v.includes(regionForCountry(r.country)) },
  { key: "iranParticipation", label: L("امکان مشارکت از ایران", "Participation from Iran"), options: iranParticipationOptions, test: (r, v) => v.includes(r.iranParticipation) },
  { key: "iranExecution", label: L("امکان اجرای پژوهش در ایران", "Execution in Iran"), options: iranExecutionOptions, test: (r, v) => v.includes(r.iranExecution) },
  { key: "remote", label: L("امکان پژوهش از راه دور", "Remote participation"), options: triOptions, test: (r, v) => v.includes(r.remoteParticipationAllowed === true ? "yes" : r.remoteParticipationAllowed === false ? "no" : "unknown") },
  { key: "localHost", label: L("الزام میزبان محلی", "Local host required"), options: triOptions, test: (r, v) => v.includes(r.localHostRequired === true ? "yes" : r.localHostRequired === false ? "no" : "unknown") },
  { key: "international", label: L("امکان مشارکت بین‌المللی", "International participation"), options: triOptions, test: (r, v) => v.includes(r.internationalParticipationAllowed === true ? "yes" : r.internationalParticipationAllowed === false ? "no" : "unknown") },
  { key: "geographyUnknown", label: L("شرایط جغرافیایی", "Geographic conditions"), options: { yes: L("نامشخص", "Unknown"), no: L("اعلام‌شده", "Stated") }, test: (r, v) => v.includes(r.geographyUnknown ? "yes" : "no") },
  {
    key: "collaboration", label: L("الزامات همکاری", "Collaboration requirements"), options: collabOptions,
    test: (r, v) => v.some((x) => {
      switch (x) {
        case "none": return r.partnerRequired === "no" && !r.consortiumRequired && !r.internationalPartnerRequired && !r.industryCollaborationRequired && !r.institutionalApplicationRequired;
        case "university_required": return r.institutionalApplicationRequired || (r.partnerTypes || []).includes("university");
        case "host_required": return !!r.localHostRequired;
        case "research_partner_required": return r.partnerRequired === "yes";
        case "industry_partner_required": return !!r.industryCollaborationRequired;
        case "international_partner_required": return !!r.internationalPartnerRequired;
        case "consortium_required": return !!r.consortiumRequired;
        case "institutional_approval": return !!r.institutionalApplicationRequired;
        case "foreign_collab_allowed": return !!r.internationalParticipationAllowed;
        default: return false;
      }
    }),
  },
  { key: "proposalLang", label: L("زبان قابل قبول پروپوزال", "Accepted proposal language"), options: LANGUAGES, test: (r, v) => v.some((x) => (r.acceptedProposalLanguages || []).includes(x)) },
  { key: "availability", label: L("زبان سند و ترجمه", "Document language / translation"), options: LANGUAGE_AVAILABILITY, test: (r, v) => v.includes(r.languageAvailability) },
  { key: "currencies", label: L("واحد پول", "Currency"), options: { IRR: L("ریال", "IRR (rial)"), IRT: L("تومان", "IRT (toman)"), USD: L("دلار آمریکا", "USD"), EUR: L("یورو", "EUR"), GBP: L("پوند", "GBP"), CAD: L("دلار کانادا", "CAD"), AUD: L("دلار استرالیا", "AUD"), JPY: L("ین", "JPY"), CHF: L("فرانک سوئیس", "CHF"), CNY: L("یوان", "CNY"), KRW: L("وون", "KRW"), TRY: L("لیر", "TRY"), INR: L("روپیه", "INR"), ZAR: L("راند", "ZAR") }, test: (r, v) => v.includes(r.currency) },
  { key: "fundingUnknown", label: L("مبلغ حمایت", "Funding amount"), options: { yes: L("مبلغ اعلام‌نشده", "Amount not stated"), no: L("مبلغ اعلام‌شده", "Amount stated") }, test: (r, v) => v.includes(r.fundingStatus === "unknown" ? "yes" : "no") },
  { key: "coFunding", label: L("الزام آورده مالی", "Co-funding"), options: coFundingOptions, test: (r, v) => v.includes(r.coFundingRequired ? "required" : r.coFundingPercentage != null ? "required" : "not_required") },
  { key: "indirect", label: L("هزینه غیرمستقیم", "Indirect costs"), options: { yes: L("مجاز", "Allowed"), no: L("غیرمجاز", "Not allowed") }, test: (r, v) => v.includes(r.indirectCostsAllowed ? "yes" : "no") },
  { key: "extended", label: L("ویژگی فراخوان", "Call features"), options: { extended: L("تمدیدشده", "Extended"), amended: L("دارای اصلاحیه", "Has amendment"), rolling: L("پذیرش مستمر", "Rolling"), unknownDeadline: L("مهلت نامشخص", "Unknown deadline"), preregPast: L("پیش‌ثبت‌نام اجباری گذشته", "Mandatory pre-registration passed") }, test: (r, v) => v.some((x) => x === "extended" ? !!r.isExtended : x === "amended" ? !!r.hasAmendment : x === "rolling" ? !!r.rollingAcceptance : x === "unknownDeadline" ? (!r.deadlineDate && !r.rollingAcceptance) : !!r.mandatoryPreRegistrationPassed) },
  { key: "duration", label: L("مدت اجرای طرح", "Project duration"), options: durationOptions, test: (r, v) => v.some((x) => durationBucket(r.projectDurationMonths) === x) },
  { key: "acceptance", label: L("وضعیت پذیرش", "Acceptance status"), options: ACCEPTANCE_STATUS, test: (r, v) => v.includes(r.acceptanceStatus) },
  { key: "validity", label: L("وضعیت اعتبار اطلاعات", "Data validity"), options: VALIDITY_STATUS, test: (r, v) => v.includes(r.dataValidity) },
  { key: "freshness", label: L("تازگی اطلاعات", "Freshness"), options: freshnessOptions, test: (r, v) => v.some((x) => freshnessMatch(r, x)) },
  { key: "researchTypes", label: L("نوع پژوهش", "Research type"), options: RESEARCH_TYPES, test: (r, v) => v.includes(r.researchType) },
  { key: "sponsorOrgs", label: L("حامی، سازمان و برنامه", "Sponsor / organization"), options: orgOptions, searchable: true, test: (r, v) => v.some((x) => [r.sponsorId, r.hostId, r.publisherId].includes(x)) },
  { key: "sourceIds", label: L("منبع انتشار", "Source"), options: sourceOptions, searchable: true, test: (r, v) => v.includes(r.sourceId) },
  { key: "sourceAccess", label: L("وضعیت دسترسی به منبع", "Source access"), options: sourceAccessOptions, test: (r, v) => v.includes(r.linkBroken ? "broken" : r.sourceAccess || "unknown") },
  { key: "docs", label: L("مدارک و راهنما", "Documents & guidance"), options: { official: L("دارای سند رسمی", "Has official document"), guideline: L("دارای راهنمای رسمی", "Has guidelines"), form: L("دارای فرم درخواست", "Has application form"), list: L("دارای فهرست مدارک", "Has document list") }, test: (r, v) => v.some((x) => x === "official" ? !!(r.officialAnnouncementUrl || r.officialId) : x === "guideline" ? !!r.guidelinesUrl || (r.documents || []).some((d) => d.type === "guide") : x === "form" ? !!r.applicationFormUrl || (r.documents || []).some((d) => d.type === "form") : (r.documents || []).length > 0) },
  // ---- personal filters (need ctx.personal) ----
  { key: "personal", label: L("وضعیت شخصی من", "My status"), options: { saved: L("ذخیره‌شده", "Saved"), unsaved: L("ذخیره‌نشده", "Not saved"), viewed: L("قبلاً مشاهده‌شده", "Viewed"), unviewed: L("مشاهده‌نشده", "Not viewed"), note: L("دارای یادداشت", "Has note"), reminder: L("دارای یادآوری", "Has reminder"), task: L("دارای وظیفه", "Has planner task") }, test: (r, v, ctx) => { const p = personalEntry(r, ctx); return v.some((x) => x === "saved" ? !!p?.saved : x === "unsaved" ? !p?.saved : x === "viewed" ? !!p?.viewed : x === "unviewed" ? !p?.viewed : x === "note" ? !!(p?.notes?.length) : x === "reminder" ? !!(p?.reminders?.length) : x === "task" ? !!(ctx?.tasks || []).some((t) => t.opportunityId === r.id) : false); } },
  { key: "personalStatus", label: L("مرحله اقدام من", "My action stage"), options: PERSONAL_STATUS, test: (r, v, ctx) => { const p = personalEntry(r, ctx); return !!p?.personalStatus && v.includes(p.personalStatus); } },
  { key: "fitResult", label: L("تناسب شرایط شخصی", "Personal fit"), options: { compatible: L("سازگار با شروط بررسی‌شده", "Compatible with checked conditions"), mismatch: L("دارای مغایرت مشخص", "Clear mismatch"), unknown: L("نیازمند بررسی / شرط نامعلوم", "Needs review / unknown condition") }, test: (r, v, ctx) => v.includes(ctx?.eligibility?.[r.id]?.verdict || "unknown") },
];

function personalEntry(r, ctx) {
  const p = ctx?.personal?.saved?.[r.id];
  const viewed = (ctx?.personal?.history?.views || []).some((x) => x.id === r.id);
  return { saved: !!p?.isSaved, viewed: !!p?.viewedAt || viewed, notes: p?.notes || [], reminders: p?.reminders || [], personalStatus: p?.personalStatus || "" };
}

function durationBucket(m) {
  if (m == null) return "unknown";
  if (m < 3) return "lt3";
  if (m <= 6) return "3-6";
  if (m <= 12) return "6-12";
  if (m <= 24) return "12-24";
  if (m <= 36) return "24-36";
  return "gt36";
}

function freshnessMatch(r, kind) {
  const updatedAgo = r.lastUpdatedDays != null ? -r.lastUpdatedDays : 9999;
  const reviewedAgo = r.lastReviewedDays != null ? -r.lastReviewedDays : 9999;
  switch (kind) {
    case "today": return updatedAgo === 0 || r.publicationDays === 0;
    case "24h": return updatedAgo <= 1;
    case "7d": return updatedAgo <= 7;
    case "30d": return updatedAgo <= 30;
    case "90d": return updatedAgo <= 90;
    case "updated": return updatedAgo <= 7;
    case "reviewed": return reviewedAgo <= 7;
    default: return false;
  }
}

// Apply amount range: only per-project amounts of the selected currency.
// Total program budget is never used here (TEST-17).
export function matchesAmount(r, params) {
  const min = params.amountMin !== "" && params.amountMin != null ? Number(params.amountMin) : null;
  const max = params.amountMax !== "" && params.amountMax != null ? Number(params.amountMax) : null;
  if (min == null && max == null) return true;
  const cur = params.amountCurrency;
  if (!cur) return true;
  const ca = comparableAmount(r);
  if (!ca || ca.currency !== cur) return false;
  if (min != null && ca.max < min) return false;
  if (max != null && ca.min > max) return false;
  return true;
}

export function matchesDeadline(r, params) {
  if (params.dueWithin) {
    const n = Number(params.dueWithin);
    const d = daysUntil(r.deadlineDate);
    if (d == null || d < 0 || r.acceptanceStatus === "closed" || r.acceptanceStatus === "cancelled") return false;
    if (n > 0 && d > n) return false;
  }
  if (params.dueFrom && r.deadlineDate && r.deadlineDate < params.dueFrom) return false;
  if (params.dueTo && r.deadlineDate && r.deadlineDate > params.dueTo) return false;
  if ((params.dueFrom || params.dueTo) && !r.deadlineDate) return false;
  return true;
}

export function passesFilters(r, params, ctx) {
  for (const g of FILTER_GROUPS) {
    const raw = params[g.key];
    if (raw == null || raw === "" || (Array.isArray(raw) && !raw.length)) continue;
    const vals = Array.isArray(raw) ? raw : String(raw).split(",").filter(Boolean);
    if (!vals.length) continue;
    if (!g.test(r, vals, ctx)) return false;
  }
  if (!matchesAmount(r, params)) return false;
  if (!matchesDeadline(r, params)) return false;
  return true;
}

const ARRAY_KEYS = FILTER_GROUPS.filter((g) => !g.single).map((g) => g.key).concat(["personal"]);

export function parseFilters(query = {}) {
  const out = {};
  for (const key of ARRAY_KEYS) {
    if (query[key] != null && query[key] !== "") out[key] = String(query[key]).split(",").map(decodeURIComponent).filter(Boolean);
  }
  if (query.collection) out.collection = query.collection;
  for (const k of ["q", "sort", "view", "page", "exclude", "mode", "scopeField", "amountMin", "amountMax", "amountCurrency", "dueWithin", "dueFrom", "dueTo", "expand", "goal"]) {
    if (query[k] != null && query[k] !== "") out[k] = query[k];
  }
  return out;
}

export function serializeFilters(params) {
  const q = {};
  for (const [k, v] of Object.entries(params)) {
    if (v == null || v === "" || v === false) continue;
    if (Array.isArray(v)) {
      if (v.length) q[k] = v.join(",");
    } else if (k === "page" && (+v === 1 || v === "1")) continue;
    else if (k === "collection" && v === "all") continue;
    else q[k] = String(v);
  }
  return q;
}

export function filterLabel(groupKey, value) {
  const g = FILTER_GROUPS.find((x) => x.key === groupKey);
  return g?.options?.[value] || null;
}

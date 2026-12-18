// Rule-based eligibility simulator (§22). Frontend-only, explicit and auditable.
// It never says "you are definitely eligible" and always shows reasons/evidence.
import { APPLICANT_TYPES, CAREER_STAGES, ELIGIBLE_ROLES, LANGUAGES, ELIGIBLE_ROLES as ROLES } from "../data/catalogs.js";
import { countryLabel } from "../data/countries.js";
import { organizationById } from "../data/organizations.js";

const T = (fa, en) => ({ fa, en });
const label = (dict, key, lang) => (dict[key] ? dict[key][lang] : key || "—");
const countryList = (codes, lang) => (codes && codes.length ? codes.map((c) => countryLabel(c, lang)).join("، ") : lang === "fa" ? "نامشخص" : "Unknown");

export const ELIGIBILITY_FIELDS = [
  "applicantType", "degree", "careerStage", "expertise", "experience", "desiredRole",
  "residenceCountry", "nationality", "executionCountry", "hostCountry", "hasHost",
  "hasUniversity", "hasPartner", "hasInternationalPartner", "hasIndustryPartner",
  "institutionalAction", "languages", "canCoFund", "legalEntityType", "consortiumMember",
];

export function emptyEligibilityInput() {
  return {
    applicantType: "", degree: "", careerStage: "", expertise: "", experience: "", desiredRole: "",
    residenceCountry: "", nationality: "", executionCountry: "", hostCountry: "", hasHost: "",
    hasUniversity: "", hasPartner: "", hasInternationalPartner: "", hasIndustryPartner: "",
    institutionalAction: "", languages: [], canCoFund: "", legalEntityType: "", consortiumMember: "",
  };
}

export function checkEligibility(record, input = {}, lang = "fa") {
  const r = record;
  const x = { ...emptyEligibilityInput(), ...input };
  const conditions = [];
  const add = (key, title, userValue, requirement, result, reason, evidence, question) => {
    conditions.push({
      key,
      title: typeof title === "string" ? T(title, title) : title,
      userValue: userValue || (lang === "fa" ? "اعلام نشده" : "Not provided"),
      requirement,
      result, // compatible | mismatch | unknown
      reason: typeof reason === "string" ? T(reason, reason) : reason,
      evidence: evidence || { fa: "پرونده نمونه؛ سند رسمی فرضی", en: "Sample record; fictional official document" },
      question: question || { fa: "این بند را با حامی تأیید کنید.", en: "Confirm this clause with the funder." },
    });
  };
  const missing = (lang === "fa" ? "اعلام نشده" : "Not provided");

  // 1. Applicant type
  if ((r.eligibleApplicantTypes || []).length) {
    const allowed = r.eligibleApplicantTypes;
    if (!x.applicantType) {
      add("applicantType", T("نوع متقاضی", "Applicant type"), missing, allowed.map((t) => label(APPLICANT_TYPES, t, lang)).join(" / "), "unknown",
        T("نوع متقاضی اعلام نشده است؛ برای نتیجه باید مشخص شود.", "Applicant type is not provided; a result requires it."));
    } else if (allowed.includes(x.applicantType)) {
      add("applicantType", T("نوع متقاضی", "Applicant type"), label(APPLICANT_TYPES, x.applicantType, lang), allowed.map((t) => label(APPLICANT_TYPES, t, lang)).join(" / "), "compatible",
        T("نوع متقاضی در فهرست مجاز فراخوان است.", "The applicant type is in the call's allowed list."));
    } else {
      add("applicantType", T("نوع متقاضی", "Applicant type"), label(APPLICANT_TYPES, x.applicantType, lang), allowed.map((t) => label(APPLICANT_TYPES, t, lang)).join(" / "), "mismatch",
        T("نوع متقاضی با فهرست مجاز فراخوان مطابقت ندارد.", "The applicant type does not match the call's allowed list."),
        null, T("آیا متقاضی دیگری می‌تواند از طرف شما درخواست دهد؟", "Can another eligible entity apply on your behalf?"));
    }
  }
  // Individual vs institutional
  if (r.individualApplicationAllowed === false && ["individual", "student", "independent_researcher"].includes(x.applicantType)) {
    add("individualApplication", T("درخواست فردی", "Individual application"), lang === "fa" ? "درخواست فردی" : "Individual application", lang === "fa" ? "فقط درخواست سازمانی مجاز است" : "Institutional application only", "mismatch",
      T("این فراخوان درخواست فردی را نمی‌پذیرد.", "This call does not accept individual applications."),
      null, T("آیا دانشگاه یا مؤسسه شما می‌تواند متقاضی رسمی باشد؟", "Can your university or institute be the official applicant?"));
  }
  if (r.institutionalApplicationRequired) {
    if (!x.institutionalAction) {
      add("institutional", T("اقدام از طریق سازمان", "Institutional application"), missing, lang === "fa" ? "الزامی" : "Required", "unknown",
        T("امکان اقدام سازمانی اعلام نشده است.", "Institutional application ability is not provided."));
    } else if (x.institutionalAction === "no") {
      add("institutional", T("اقدام از طریق سازمان", "Institutional application"), lang === "fa" ? "ندارم" : "No", lang === "fa" ? "الزامی" : "Required", "mismatch",
        T("درخواست باید از طریق سازمان یا دانشگاه ارسال شود.", "The application must be submitted through an organization or university."));
    } else {
      add("institutional", T("اقدام از طریق سازمان", "Institutional application"), lang === "fa" ? "دارم" : "Yes", lang === "fa" ? "الزامی" : "Required", "compatible",
        T("امکان اقدام سازمانی با شرط فراخوان سازگار است.", "Institutional application fits the call requirement."));
    }
  }
  // 2. Degree / career stage
  const degrees = r.academicDegrees || [];
  const stages = r.careerStages || [];
  if (degrees.length || (stages.length && !stages.includes("no_restriction"))) {
    const reqText = [...degrees.map((d) => label(CAREER_STAGES, d, lang)), ...stages.map((s) => label(CAREER_STAGES, s, lang))].join(" / ");
    if (stages.includes("no_restriction")) {
      // no restriction: skip
    } else if (!x.degree && !x.careerStage) {
      add("degree", T("مقطع و مرحله شغلی", "Degree and career stage"), missing, reqText, "unknown",
        T("مقطع تحصیلی یا مرحله شغلی اعلام نشده است.", "Degree or career stage is not provided."));
    } else {
      const ok = (x.degree && degrees.includes(x.degree)) || (x.careerStage && stages.includes(x.careerStage)) || (!degrees.length && x.careerStage && stages.includes(x.careerStage));
      add("degree", T("مقطع و مرحله شغلی", "Degree and career stage"),
        [x.degree ? label(CAREER_STAGES, x.degree, lang) : "", x.careerStage ? label(CAREER_STAGES, x.careerStage, lang) : ""].filter(Boolean).join(" · "),
        reqText, ok ? "compatible" : "mismatch",
        ok ? T("مقطع یا مرحله شغلی در فهرست مجاز است.", "Degree or career stage is in the allowed list.") : T("مقطع یا مرحله شغلی با شرط فراخوان مطابقت ندارد.", "Degree or career stage does not match the call requirement."));
    }
  }
  // 3. Role
  if ((r.eligibleRoles || []).length) {
    const roles = r.eligibleRoles.map((k) => label(ROLES, k, lang)).join(" / ");
    if (!x.desiredRole) {
      add("role", T("نقش موردنظر", "Desired role"), missing, roles, "unknown", T("نقش موردنظر اعلام نشده است.", "Desired role is not provided."));
    } else if (r.eligibleRoles.includes(x.desiredRole)) {
      add("role", T("نقش موردنظر", "Desired role"), label(ROLES, x.desiredRole, lang), roles, "compatible", T("این نقش برای فراخوان مجاز است.", "This role is allowed for the call."));
    } else {
      add("role", T("نقش موردنظر", "Desired role"), label(ROLES, x.desiredRole, lang), roles, "mismatch", T("این نقش در فهرست نقش‌های مجاز فراخوان نیست.", "This role is not in the call's eligible roles."));
    }
  }
  // 4. Nationality
  if (r.nationalityPolicy === "restricted") {
    if (!x.nationality) {
      add("nationality", T("تابعیت", "Nationality"), missing, countryList(r.eligibleNationalities, lang), "unknown", T("تابعیت اعلام نشده است؛ شرط تابعیت این فراخوان محدود است.", "Nationality is not provided; this call restricts nationality."));
    } else if ((r.eligibleNationalities || []).includes(x.nationality)) {
      add("nationality", T("تابعیت", "Nationality"), countryLabel(x.nationality, lang), countryList(r.eligibleNationalities, lang), "compatible", T("تابعیت با شرط فراخوان مطابقت دارد.", "Nationality matches the call condition."));
    } else {
      add("nationality", T("تابعیت", "Nationality"), countryLabel(x.nationality, lang), countryList(r.eligibleNationalities, lang), "mismatch", T("تابعیت با کشورهای مجاز فراخوان مطابقت ندارد.", "Nationality does not match the call's allowed countries."));
    }
  } else if (r.nationalityPolicy === "unknown" || r.geographyUnknown) {
    add("nationality", T("تابعیت", "Nationality"), x.nationality ? countryLabel(x.nationality, lang) : missing, lang === "fa" ? "نامشخص" : "Unknown", "unknown", T("سند درباره شرط تابعیت اطلاعات کافی ندارد.", "The document lacks enough information about nationality requirements."),
      null, T("آیا محدودیت تابعیت برای این فراخوان وجود دارد؟", "Is there a nationality restriction for this call?"));
  } else {
    add("nationality", T("تابعیت", "Nationality"), x.nationality ? countryLabel(x.nationality, lang) : missing, lang === "fa" ? "بدون محدودیت اعلام‌شده" : "No stated restriction", "compatible", T("محدودیت تابعیتی در سند اعلام نشده است.", "No nationality restriction is stated in the document."));
  }
  // 5. Residence
  if (r.residencePolicy === "restricted") {
    if (!x.residenceCountry) {
      add("residence", T("کشور اقامت", "Country of residence"), missing, countryList(r.eligibleResidence, lang), "unknown", T("کشور اقامت اعلام نشده است.", "Country of residence is not provided."));
    } else if ((r.eligibleResidence || []).includes(x.residenceCountry)) {
      add("residence", T("کشور اقامت", "Country of residence"), countryLabel(x.residenceCountry, lang), countryList(r.eligibleResidence, lang), "compatible", T("کشور اقامت مجاز است.", "Country of residence is allowed."));
    } else {
      add("residence", T("کشور اقامت", "Country of residence"), countryLabel(x.residenceCountry, lang), countryList(r.eligibleResidence, lang), "mismatch", T("اقامت در این کشور مجاز نیست.", "Residence in this country is not eligible."));
    }
  } else if (r.residencePolicy === "unknown" || r.geographyUnknown) {
    add("residence", T("کشور اقامت", "Country of residence"), x.residenceCountry ? countryLabel(x.residenceCountry, lang) : missing, lang === "fa" ? "نامشخص" : "Unknown", "unknown", T("شرط اقامت در سند مشخص نیست.", "The residence condition is not clear in the document."));
  }
  // 6. Eligible applicant countries
  if ((r.eligibleApplicantCountries || []).length) {
    if (!x.residenceCountry) {
      add("applicantCountry", T("کشور مجاز متقاضی", "Eligible applicant country"), missing, countryList(r.eligibleApplicantCountries, lang), "unknown", T("کشور اقامت برای بررسی کشور مجاز متقاضی لازم است.", "Country of residence is needed to check eligible applicant countries."));
    } else if (r.eligibleApplicantCountries.includes(x.residenceCountry)) {
      add("applicantCountry", T("کشور مجاز متقاضی", "Eligible applicant country"), countryLabel(x.residenceCountry, lang), countryList(r.eligibleApplicantCountries, lang), "compatible", T("کشور شما در فهرست کشورهای مجاز متقاضی است.", "Your country is in the eligible applicant list."));
    } else {
      add("applicantCountry", T("کشور مجاز متقاضی", "Eligible applicant country"), countryLabel(x.residenceCountry, lang), countryList(r.eligibleApplicantCountries, lang), "mismatch", T("کشور شما در فهرست کشورهای مجاز متقاضی نیست.", "Your country is not in the eligible applicant list."));
    }
  }
  // 7. Host
  if (r.localHostRequired || (r.hostCountries || []).length || r.hostId) {
    const hostText = (r.hostCountries || []).length ? countryList(r.hostCountries, lang) : r.hostId && organizationById[r.hostId] ? organizationById[r.hostId][lang] : lang === "fa" ? "میزبان دانشگاهی" : "Academic host";
    if (!x.hostCountry && !x.hasHost) {
      add("host", T("میزبان", "Host"), missing, hostText, "unknown",
        T("میزبان مشخص نشده است؛ این فراخوان به میزبان نیاز دارد.", "No host is identified; this call requires a host."),
        null, T("آیا میزبان در کشور یا سازمان مجاز دارید؟", "Do you have a host in the allowed country or organization?"));
    } else if (x.hostCountry && (r.hostCountries || []).length && !r.hostCountries.includes(x.hostCountry)) {
      add("host", T("میزبان", "Host"), countryLabel(x.hostCountry, lang), hostText, "mismatch",
        T("کشور میزبان انتخابی شما در کشورهای مجاز میزبان نیست.", "Your chosen host country is not among the allowed host countries."),
        null, T("آیا می‌توانید میزبان را در کشور مجاز پیدا کنید؟", "Can you find a host in an allowed country?"));
    } else if (x.hasHost === "no") {
      add("host", T("میزبان", "Host"), lang === "fa" ? "ندارم" : "No", hostText, "unknown",
        T("هنوز میزبانی ندارید؛ فراخوان بدون میزبان مجاز قابل اقدام قطعی نیست.", "You do not have a host yet; the call cannot be treated as actionable without an eligible host."));
    } else if (x.hostCountry) {
      add("host", T("میزبان", "Host"), countryLabel(x.hostCountry, lang), hostText, "compatible", T("کشور میزبان با شرط فراخوان سازگار است.", "The host country fits the call condition."));
    } else {
      add("host", T("میزبان", "Host"), x.hasHost === "yes" ? (lang === "fa" ? "دارم" : "Yes") : missing, hostText, "unknown", T("کشور میزبان برای بررسی دقیق مشخص نیست.", "The host country is not specified for an exact check."));
    }
  }
  // 8. Project execution country
  if (r.projectCountryPolicy === "restricted" && (r.eligibleProjectCountries || []).length) {
    if (!x.executionCountry) {
      add("execution", T("کشور محل اجرای پروژه", "Project execution country"), missing, countryList(r.eligibleProjectCountries, lang), "unknown", T("کشور محل اجرا اعلام نشده است.", "Execution country is not provided."));
    } else if (r.eligibleProjectCountries.includes(x.executionCountry)) {
      add("execution", T("کشور محل اجرای پروژه", "Project execution country"), countryLabel(x.executionCountry, lang), countryList(r.eligibleProjectCountries, lang), "compatible", T("محل اجرای پروژه مجاز است.", "The project execution country is allowed."));
    } else {
      add("execution", T("کشور محل اجرای پروژه", "Project execution country"), countryLabel(x.executionCountry, lang), countryList(r.eligibleProjectCountries, lang), "mismatch", T("اجرای پروژه در این کشور مجاز نیست.", "Project execution in this country is not eligible."));
    }
  }
  // 9. Partner / consortium / industry
  if (r.partnerRequired === "yes") {
    if (x.hasPartner === "yes") add("partner", T("شریک پژوهشی", "Research partner"), lang === "fa" ? "دارم" : "Yes", lang === "fa" ? "الزامی" : "Required", "compatible", T("شریک پژوهشی اعلام‌شده با شرط فراخوان سازگار است.", "The stated research partner fits the call requirement."));
    else add("partner", T("شریک پژوهشی", "Research partner"), x.hasPartner === "no" ? (lang === "fa" ? "ندارم" : "No") : missing, lang === "fa" ? "الزامی" : "Required", "unknown", T("این فراخوان شریک پژوهشی می‌خواهد که هنوز تأیید نشده است.", "This call requires a research partner that is not yet confirmed."));
  }
  if (r.internationalPartnerRequired) {
    if (x.hasInternationalPartner === "yes") add("intlPartner", T("شریک بین‌المللی", "International partner"), lang === "fa" ? "دارم" : "Yes", lang === "fa" ? "الزامی" : "Required", "compatible", T("شریک بین‌المللی اعلام‌شده با شرط سازگار است.", "The stated international partner fits the requirement."));
    else add("intlPartner", T("شریک بین‌المللی", "International partner"), x.hasInternationalPartner === "no" ? (lang === "fa" ? "ندارم" : "No") : missing, lang === "fa" ? "الزامی" : "Required", "unknown", T("الزام شریک بین‌المللی باید پیش از اقدام تأمین شود.", "The international-partner requirement must be met before applying."));
  }
  if (r.consortiumRequired) {
    if (x.consortiumMember === "yes") add("consortium", T("عضویت در کنسرسیوم", "Consortium membership"), lang === "fa" ? "دارم" : "Yes", lang === "fa" ? `حداقل ${r.minimumPartners || 2} عضو` : `At least ${r.minimumPartners || 2} partners`, "compatible", T("عضویت کنسرسیوم با شرط سازگار است.", "Consortium membership fits the requirement."));
    else add("consortium", T("عضویت در کنسرسیوم", "Consortium membership"), x.consortiumMember === "no" ? (lang === "fa" ? "ندارم" : "No") : missing, lang === "fa" ? `کنسرسیوم ${r.minimumPartners || 2} تا ${r.maximumPartners || "چند"} عضو` : `Consortium of ${r.minimumPartners || 2}–${r.maximumPartners || "several"}`, "unknown", T("الزام کنسرسیوم هنوز تأمین نشده است.", "The consortium requirement is not yet met."));
  }
  if (r.industryCollaborationRequired) {
    if (x.hasIndustryPartner === "yes") add("industry", T("شریک صنعتی", "Industry partner"), lang === "fa" ? "دارم" : "Yes", lang === "fa" ? "الزامی" : "Required", "compatible", T("شریک صنعتی با شرط سازگار است.", "The industry partner fits the requirement."));
    else add("industry", T("شریک صنعتی", "Industry partner"), x.hasIndustryPartner === "no" ? (lang === "fa" ? "ندارم" : "No") : missing, lang === "fa" ? "الزامی" : "Required", "unknown", T("همکاری صنعتی باید پیش از اقدام تأمین شود.", "Industry collaboration must be secured before applying."));
  }
  // 10. Co-funding
  if (r.coFundingRequired || r.coFundingPercentage != null) {
    const req = r.coFundingPercentage != null ? `${r.coFundingPercentage}%` : lang === "fa" ? "الزامی" : "Required";
    if (!x.canCoFund) add("coFunding", T("آورده مالی", "Co-funding"), missing, req, "unknown", T("توان تأمین آورده مالی اعلام نشده است.", "Ability to provide co-funding is not provided."));
    else if (x.canCoFund === "no") add("coFunding", T("آورده مالی", "Co-funding"), lang === "fa" ? "ندارم" : "No", req, "mismatch", T("این فراخوان آورده مالی الزامی دارد.", "This call requires co-funding."));
    else add("coFunding", T("آورده مالی", "Co-funding"), lang === "fa" ? "دارم" : "Yes", req, "compatible", T("آورده مالی اعلام‌شده با شرط سازگار است.", "The stated co-funding fits the requirement."));
  }
  // 11. Proposal language
  const langs = r.acceptedProposalLanguages || [];
  if (langs.length) {
    const userLangs = Array.isArray(x.languages) ? x.languages : [];
    const req = langs.map((l) => label(LANGUAGES, l, lang)).join(" / ");
    if (!userLangs.length) add("language", T("زبان پیشنهاد", "Proposal language"), missing, req, "unknown", T("زبان‌های قابل استفاده اعلام نشده است.", "Usable languages are not provided."));
    else if (userLangs.some((l) => langs.includes(l))) add("language", T("زبان پیشنهاد", "Proposal language"), userLangs.map((l) => label(LANGUAGES, l, lang)).join("، "), req, "compatible", T("زبان شما برای ارسال پیشنهاد قابل قبول است.", "Your language is acceptable for the proposal."));
    else add("language", T("زبان پیشنهاد", "Proposal language"), userLangs.map((l) => label(LANGUAGES, l, lang)).join("، "), req, "mismatch", T("زبان قابل استفاده شما با زبان‌های مورد قبول فراخوان مطابقت ندارد.", "Your usable language does not match the accepted proposal languages."));
  }
  // 12. Iran execution / geography unknown
  if (r.iranExecution === "unknown" || r.geographyUnknown) {
    if (x.executionCountry === "ir" || x.residenceCountry === "ir" || x.nationality === "ir" || !x.executionCountry) {
      add("iranExecution", T("اجرای پژوهش در ایران", "Research execution in Iran"), x.executionCountry ? countryLabel(x.executionCountry, lang) : missing, lang === "fa" ? "اطلاعات سند ناقص است" : "Document lacks information", "unknown",
        T("سند درباره محل اجرای پژوهش در ایران یا مجاز بودن اجرای آن اطلاعات کافی ندارد.", "The document lacks sufficient information about executing research in Iran."),
        null, T("آیا اجرای پژوهش در ایران و دریافت حمایت از خارج از کشور مجاز است؟", "Is research execution in Iran and receipt of funding from abroad allowed?"));
    }
  } else if (r.iranExecution === "not_allowed" && (x.executionCountry === "ir" || x.residenceCountry === "ir")) {
    add("iranExecution", T("اجرای پژوهش در ایران", "Research execution in Iran"), countryLabel(x.executionCountry || x.residenceCountry, lang), lang === "fa" ? "غیرمجاز" : "Not allowed", "mismatch", T("اجرای پژوهش در ایران طبق این سند مجاز نیست.", "Research execution in Iran is not allowed under this document."));
  }
  // 13. Mandatory pre-registration passed
  if (r.mandatoryPreRegistrationPassed) {
    add("prereg", T("پیش‌ثبت‌نام اجباری", "Mandatory pre-registration"), lang === "fa" ? "گذشته" : "Passed", lang === "fa" ? "پیش از مهلت انجام شود" : "Required before deadline", "mismatch",
      T("مهلت پیش‌ثبت‌نام اجباری گذشته است؛ حتی با وجود مهلت پیشنهاد کامل، اقدام جدید ممکن است پذیرفته نشود. این موضوع را با حامی تأیید کنید.", "The mandatory pre-registration deadline has passed; even with a full-proposal deadline, a new application may not be accepted. Confirm with the funder."));
  }
  // 14. Data validity
  if (r.dataValidity === "conflicting") {
    add("conflict", T("تعارض اطلاعات", "Conflicting information"), lang === "fa" ? "دارای تعارض" : "Conflicting", lang === "fa" ? "باید رفع شود" : "Must be resolved", "unknown", T("اطلاعات منبع دچار تعارض است؛ نتیجه قطعی نباید صادر شود.", "Source information conflicts; no definitive result should be issued."));
  }

  let verdict = "compatible";
  if (conditions.some((c) => c.result === "mismatch")) verdict = "mismatch";
  else if (conditions.some((c) => c.result === "unknown")) verdict = "unknown";
  else if (!conditions.length) verdict = "unknown";
  return {
    verdict,
    conditions,
    checkedAt: new Date().toISOString(),
    disclaimer: {
      fa: "این ارزیابی قاعده‌محور و بر اساس داده نمونه است. به معنی تأیید صلاحیت یا تضمین پذیرش نیست.",
      en: "This rule-based assessment uses sample data. It does not confirm eligibility or guarantee acceptance.",
    },
    message: {
      compatible: { fa: "سازگار با شروط بررسی‌شده", en: "Compatible with checked conditions" },
      mismatch: { fa: "دارای مغایرت مشخص", en: "Clear mismatch" },
      unknown: { fa: "نیازمند بررسی", en: "Needs review" },
    }[verdict],
  };
}

export const eligibilityService = {
  async check(record, input, lang) {
    await Promise.resolve();
    return checkEligibility(record, input, lang);
  },
};

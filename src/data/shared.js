// Shared fixture helpers (all records are fictional interface examples).
export const doc = (key, fa, en, type, mandatory, extra = {}) => ({
  id: key,
  name: { fa, en },
  type,
  mandatory,
  format: "PDF",
  language: "en",
  version: "1.0",
  description: null,
  url: `https://example.org/pajouhnama/docs/${key}`,
  lastCheckedDays: -5,
  availabilityStatus: "available",
  ...extra,
});

export const stdDocs = (extra = []) => [
  doc("application-form", "فرم درخواست", "Application form", "form", true),
  doc("proposal", "پروپوزال پژوهشی", "Research proposal", "proposal", true),
  doc("cv", "رزومه", "Curriculum vitae", "cv", true),
  doc("budget", "بودجه پیشنهادی", "Proposed budget", "budget", true),
  doc("university-letter", "معرفی‌نامه دانشگاه", "University endorsement letter", "university_letter", false),
  doc("guidelines", "راهنمای رسمی", "Official guidelines", "guide", false),
  ...extra,
];

export const genericSteps = (lang = "en") => [
  { fa: "پرونده راهنمای رسمی را کامل بخوانید.", en: "Read the official guidelines carefully." },
  { fa: "مدارک را در قالب خواسته‌شده آماده کنید.", en: "Prepare the required documents in the requested format." },
  { fa: "درگاه رسمی حامی را باز کنید و فرم را تکمیل کنید.", en: "Open the funder's official portal and complete the form." },
  { fa: "پیش از مهلت، درخواست را در مرجع رسمی ثبت کنید.", en: "Submit the application on the official portal before the deadline." },
];

export const opp = (raw) => {
  const record = {
    documents: stdDocs(),
    applicationSteps: genericSteps(),
    evaluationProcess: {
      fa: "ارزیابی توسط پنل فرضی حامی بر اساس کیفیت علمی و تناسب موضوعی انجام می‌شود. این توضیح نمونه است.",
      en: "Evaluation is by the fictional funder panel on scientific quality and topical fit. This description is a sample.",
    },
    ...raw,
  };
  if (!record.summary) {
    record.summary = {
      fa: record.fa + " — نمونه فرضی برای آزمون رابط کاربری.",
      en: record.en + " — fictional example for interface testing.",
    };
  }
  if (!record.problemStatement) record.problemStatement = record.summary;
  if (!record.mainObjective) record.mainObjective = record.summary;
  if (!record.expectedOutputs) {
    record.expectedOutputs = {
      fa: "گزارش علمی و خلاصه سیاستی برای استفاده ذی‌نفعان.",
      en: "A scientific report and policy brief for stakeholders.",
    };
  }
  if (!record.researchQuestions) {
    record.researchQuestions = {
      fa: "پرسش اصلی: این پژوهش چه شواهد کاربردی برای مسئله ارائه می‌کند؟",
      en: "Main question: what actionable evidence does this research provide?",
    };
  }
  return record;
};

export const need = (raw) => ({
  recordType: "need",
  opportunityType: "research_need",
  supportType: "not_stated",
  fundingStatus: "unknown",
  amountStatus: "not-applicable",
  currency: null,
  deadlinePrecision: "unknown",
  dataValidity: "needs_review",
  officialAnnouncementUrl: "https://example.org/pajouhnama/needs/",
  applicationUrl: "",
  sourceId: "src-nan",
  sourcePattern: "official-portal",
  ...raw,
});

export const archive = (raw) => ({
  recordType: "archive",
  opportunityType: "other",
  currency: null,
  fundingStatus: "unknown",
  amountStatus: "unknown",
  dataValidity: "verified",
  archivedProject: true,
  ...raw,
});

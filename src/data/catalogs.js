// Central catalogues of labels used by filters, forms and detail pages.
const B = (fa, en) => ({ fa, en });

export const OPPORTUNITY_TYPES = {
  grant: B("گرنت آزاد", "Open grant"),
  thematic_grant: B("گرنت موضوعی", "Thematic grant"),
  starter_grant: B("گرنت آغاز پژوهش", "Starter grant"),
  joint_grant: B("گرنت پژوهش مشترک", "Joint research grant"),
  data_publication: B("حمایت از انتشار داده", "Data publication support"),
  custom_project: B("طرح پژوهشی سفارشی", "Custom research project"),
  rfp: B("درخواست پیشنهاد پژوهشی (RFP)", "Request for proposals (RFP)"),
  research_contract: B("قرارداد پژوهشی", "Research contract"),
  tender: B("مناقصه پژوهشی", "Research tender"),
  feasibility: B("مطالعه امکان‌سنجی", "Feasibility study"),
  evaluation: B("پروژه ارزیابی", "Evaluation project"),
  rnd: B("تحقیق و توسعه (R&D)", "Research and development (R&D)"),
  master_thesis: B("حمایت پایان‌نامه کارشناسی ارشد", "Master's thesis support"),
  phd_thesis: B("حمایت رساله دکتری", "Doctoral thesis support"),
  phd_position: B("موقعیت دکتری دارای پروژه", "Funded PhD position"),
  postdoc: B("فرصت پسادکتری", "Postdoctoral fellowship"),
  fellowship: B("فرصت مطالعاتی", "Research fellowship / sabbatical"),
  research_travel: B("سفر پژوهشی", "Research travel grant"),
  innovation_challenge: B("چالش نوآوری", "Innovation challenge"),
  research_prize: B("جایزه پژوهشی", "Research prize"),
  equipment_access: B("دسترسی به تجهیزات آزمایشگاهی", "Laboratory equipment access"),
  data_access: B("دسترسی به مجموعه داده", "Dataset access"),
  computing_access: B("دسترسی به زیرساخت محاسباتی", "Computing infrastructure access"),
  partner_search: B("جذب شریک پژوهشی", "Research partner search"),
  international_collab: B("همکاری بین‌المللی", "International collaboration"),
  industry_collab: B("همکاری دانشگاه و صنعت", "University–industry collaboration"),
  research_need: B("نیاز پژوهشی بدون بودجه اعلام‌شده", "Research need (no stated funding)"),
  org_priority: B("اولویت پژوهشی سازمان", "Organizational research priority"),
  non_cash_support: B("حمایت غیرنقدی", "Non-cash support"),
  other: B("سایر فرصت‌های مرتبط", "Other relevant opportunity"),
};

export const SUPPORT_TYPES = {
  grant: B("گرنت", "Grant"),
  donation: B("کمک بلاعوض", "Donation / grant"),
  contract: B("قرارداد خدمات پژوهشی", "Research service contract"),
  loan: B("وام", "Loan"),
  prize: B("جایزه", "Prize"),
  stipend: B("کمک‌هزینه", "Stipend"),
  cash: B("حمایت نقدی", "Cash funding"),
  non_cash: B("حمایت غیرنقدی", "Non-cash support"),
  equipment: B("تجهیزات", "Equipment"),
  data: B("داده", "Data"),
  computing: B("زیرساخت محاسباتی", "Computing infrastructure"),
  travel: B("هزینه سفر", "Travel costs"),
  accommodation: B("هزینه اقامت", "Accommodation costs"),
  salary: B("حقوق یا کمک‌هزینه پژوهشگر", "Researcher salary / stipend"),
  mixed: B("حمایت ترکیبی", "Mixed support"),
  not_stated: B("اعلام‌نشده", "Not stated"),
};

export const APPLICANT_TYPES = {
  individual: B("فرد حقیقی", "Individual"),
  student: B("دانشجو", "Student"),
  independent_researcher: B("پژوهشگر مستقل", "Independent researcher"),
  faculty: B("عضو هیئت علمی", "Faculty member"),
  professor: B("استاد دانشگاه", "University professor"),
  postdoc: B("پژوهشگر پسادکتری", "Postdoctoral researcher"),
  university: B("دانشگاه", "University"),
  research_center: B("پژوهشگاه", "Research center"),
  research_institute: B("مؤسسه پژوهشی", "Research institute"),
  company: B("شرکت", "Company"),
  knowledge_company: B("شرکت دانش‌بنیان", "Knowledge-based company"),
  startup: B("استارتاپ", "Startup"),
  government: B("سازمان دولتی", "Government organization"),
  ngo: B("سازمان غیردولتی", "NGO"),
  charity: B("مؤسسه خیریه", "Charity"),
  research_group: B("گروه پژوهشی", "Research group"),
  consortium: B("کنسرسیوم", "Consortium"),
  legal_entity: B("شخصیت حقوقی", "Legal entity"),
  other: B("سایر موارد", "Other"),
  not_stated: B("اعلام‌نشده", "Not stated"),
};

export const CAREER_STAGES = {
  bachelor: B("کارشناسی", "Bachelor's"),
  master: B("کارشناسی ارشد", "Master's"),
  phd: B("دکتری", "PhD"),
  postdoc: B("پسادکتری", "Postdoc"),
  early_career: B("پژوهشگر تازه‌کار", "Early-career researcher"),
  early_professional: B("پژوهشگر ابتدای مسیر حرفه‌ای", "Starting professional"),
  mid_career: B("پژوهشگر میان‌دوره", "Mid-career researcher"),
  senior_researcher: B("پژوهشگر ارشد", "Senior researcher"),
  assistant_prof: B("استادیار", "Assistant professor"),
  associate_prof: B("دانشیار", "Associate professor"),
  professor: B("استاد", "Professor"),
  no_restriction: B("بدون محدودیت اعلام‌شده", "No stated restriction"),
  unknown: B("نامشخص", "Unknown"),
};

export const ELIGIBLE_ROLES = {
  pi: B("مجری اصلی", "Principal investigator"),
  principal_investigator: B("Principal Investigator", "Principal Investigator"),
  co_investigator: B("همکار اصلی پژوهش (Co-I)", "Co-Investigator"),
  research_collaborator: B("همکار پژوهشی", "Research collaborator"),
  project_partner: B("شریک پروژه", "Project partner"),
  consortium_partner: B("شریک کنسرسیوم", "Consortium partner"),
  consortium_leader: B("رهبر کنسرسیوم", "Consortium leader"),
  host: B("میزبان", "Host"),
  co_pi: B("مجری فرعی", "Co-investigator / co-PI"),
  consultant: B("مشاور پژوهشی", "Research consultant"),
  individual_applicant: B("متقاضی فردی", "Individual applicant"),
  institutional_applicant: B("متقاضی سازمانی", "Institutional applicant"),
  unknown: B("نامشخص", "Unknown"),
};

export const COLLAB_REQUIREMENTS = {
  none: B("بدون الزام همکاری", "No collaboration required"),
  university_required: B("نیاز به دانشگاه", "University required"),
  host_required: B("نیاز به میزبان", "Host required"),
  research_partner_required: B("نیاز به شریک پژوهشی", "Research partner required"),
  industry_partner_required: B("نیاز به شریک صنعتی", "Industry partner required"),
  international_partner_required: B("نیاز به مشارکت بین‌المللی", "International partner required"),
  consortium_required: B("نیاز به کنسرسیوم", "Consortium required"),
  institutional_approval: B("نیاز به تأیید سازمان", "Institutional approval required"),
  foreign_collab_allowed: B("امکان همکاری خارجی", "Foreign collaboration allowed"),
  unknown: B("نامشخص", "Unknown"),
};

export const LANGUAGES = {
  fa: B("فارسی", "Persian"),
  en: B("انگلیسی", "English"),
  ar: B("عربی", "Arabic"),
  de: B("آلمانی", "German"),
  fr: B("فرانسوی", "French"),
  es: B("اسپانیایی", "Spanish"),
  other: B("سایر زبان‌ها", "Other languages"),
};

export const LANGUAGE_AVAILABILITY = {
  fa_only: B("فقط فارسی", "Persian only"),
  en_only: B("فقط انگلیسی", "English only"),
  bilingual: B("دوزبانه", "Bilingual"),
  multilingual: B("چندزبانه", "Multilingual"),
  original_only: B("فقط متن اصلی", "Original text only"),
  fa_translation: B("ترجمه فارسی موجود", "Persian translation available"),
  en_translation: B("ترجمه انگلیسی موجود", "English translation available"),
};

export const RESEARCH_TYPES = {
  basic: B("بنیادی", "Basic"),
  applied: B("کاربردی", "Applied"),
  developmental: B("توسعه‌ای", "Developmental"),
  experimental: B("تجربی", "Experimental"),
  theoretical: B("نظری", "Theoretical"),
  qualitative: B("کیفی", "Qualitative"),
  quantitative: B("کمی", "Quantitative"),
  mixed: B("ترکیبی", "Mixed methods"),
  interdisciplinary: B("میان‌رشته‌ای", "Interdisciplinary"),
  rnd: B("تحقیق و توسعه", "R&D"),
};

export const ACCEPTANCE_STATUS = {
  upcoming: B("آتی", "Upcoming"),
  open: B("باز", "Open"),
  rolling: B("مستمر", "Rolling"),
  closed: B("بسته", "Closed"),
  suspended: B("تعلیق‌شده", "Suspended"),
  cancelled: B("لغوشده", "Cancelled"),
};

export const VALIDITY_STATUS = {
  verified: B("تأییدشده", "Verified"),
  needs_review: B("نیازمند بازبینی", "Needs review"),
  conflicting: B("دارای تعارض", "Conflicting"),
  outdated: B("قدیمی", "Outdated"),
  partial_unknown: B("بخشی از اطلاعات نامعلوم", "Partially unknown"),
};

export const SOURCE_ACCESS = {
  available: B("در دسترس", "Available"),
  unavailable: B("در دسترس نیست", "Unavailable"),
  unknown: B("نامشخص", "Unknown"),
};

export const PERSONAL_STATUS = {
  saved: B("ذخیره‌شده", "Saved"),
  reviewing: B("در حال بررسی", "Reviewing"),
  need_inquiry: B("نیازمند استعلام", "Inquiry needed"),
  preparing: B("در حال آماده‌سازی", "Preparing"),
  ready_to_submit: B("آماده ارسال", "Ready to submit"),
  submitted: B("ارسال‌شده", "Submitted"),
  waiting_result: B("در انتظار نتیجه", "Waiting for result"),
  accepted: B("پذیرفته‌شده", "Accepted"),
  rejected: B("ردشده", "Rejected"),
  withdrawn: B("انصراف", "Withdrawn"),
  outcome_received: B("نتیجه‌گرفته", "Outcome received"),
  personal_archive: B("بایگانی شخصی", "Personal archive"),
};

export const RESEARCH_TYPES_LIST = Object.keys(RESEARCH_TYPES);
export const PERSONAL_STATUS_LIST = Object.keys(PERSONAL_STATUS);

export const DOC_TYPES = {
  form: B("فرم درخواست", "Application form"),
  proposal: B("پروپوزال", "Proposal"),
  summary: B("خلاصه پژوهش", "Research summary"),
  cv: B("رزومه", "CV"),
  team_cv: B("رزومه اعضای تیم", "Team CVs"),
  support_letter: B("نامه حمایت", "Support letter"),
  university_letter: B("معرفی‌نامه دانشگاه", "University endorsement letter"),
  host_letter: B("نامه میزبان", "Host letter"),
  schedule: B("برنامه زمان‌بندی", "Work plan"),
  budget: B("بودجه پیشنهادی", "Proposed budget"),
  degree: B("مدارک تحصیلی", "Degree certificates"),
  record: B("سوابق پژوهشی", "Research record"),
  ethics: B("مستندات اخلاق پژوهش", "Research ethics documents"),
  agreement: B("توافق‌نامه همکاری", "Collaboration agreement"),
  annex: B("سایر پیوست‌های لازم", "Other annexes"),
  guide: B("راهنمای رسمی", "Official guidelines"),
};

export const CHANGE_TYPES = {
  published: B("انتشار", "Published"),
  title_fix: B("اصلاح عنوان", "Title corrected"),
  amount_fix: B("اصلاح مبلغ", "Amount corrected"),
  eligibility_change: B("تغییر شرایط متقاضی", "Applicant conditions changed"),
  documents_change: B("تغییر مدارک", "Documents changed"),
  deadline_change: B("تغییر مهلت", "Deadline changed"),
  extension: B("تمدید", "Extension"),
  suspension: B("تعلیق", "Suspended"),
  reopening: B("بازگشایی", "Reopened"),
  cancellation: B("لغو", "Cancelled"),
  acceptance_end: B("پایان پذیرش", "Acceptance ended"),
  data_fix: B("رفع خطای اطلاعات", "Data error fixed"),
  review: B("آخرین بررسی", "Last review"),
};

export const EVENT_TYPES = {
  announcement: B("اعلام اولیه", "Initial announcement"),
  publication: B("تاریخ انتشار", "Publication date"),
  opening: B("بازگشایی", "Opening date"),
  info_session: B("جلسه معرفی", "Information session"),
  qa_session: B("جلسه پرسش و پاسخ", "Q&A session"),
  registration_deadline: B("مهلت ثبت‌نام", "Registration deadline"),
  preregistration_deadline: B("مهلت پیش‌ثبت‌نام", "Pre-registration deadline"),
  eoi_deadline: B("مهلت اعلام علاقه‌مندی", "Expression of interest deadline"),
  short_proposal_deadline: B("مهلت پیشنهاد اولیه/کوتاه", "Preliminary/short proposal deadline"),
  full_proposal_deadline: B("مهلت پیشنهاد کامل", "Full proposal deadline"),
  documents_deadline: B("مهلت ارسال مدارک", "Documents deadline"),
  correction_deadline: B("مهلت اصلاح", "Correction deadline"),
  extension_date: B("تاریخ تمدید", "Extension date"),
  evaluation_date: B("تاریخ ارزیابی", "Evaluation date"),
  interview_date: B("تاریخ مصاحبه", "Interview date"),
  result_date: B("تاریخ اعلام نتیجه", "Result announcement"),
  project_start: B("تاریخ شروع پروژه", "Project start"),
  project_end: B("تاریخ پایان پروژه", "Project end"),
  personal_deadline: B("مهلت داخلی کاربر", "Personal / internal deadline"),
};

export const GOALS = [
  { id: "custom-project", icon: "briefcase-business", fa: "اجرای پروژه سفارشی", en: "Run a commissioned project", descFa: "پروژه‌ها، قراردادها و RFP", descEn: "Projects, contracts and RFPs", filter: { types: ["custom_project", "research_contract", "rfp", "tender", "feasibility", "evaluation", "rnd"] } },
  { id: "fund-idea", icon: "circle-dollar-sign", fa: "تأمین مالی ایده پژوهشی خودم", en: "Fund my own research idea", descFa: "گرنت‌های آزاد و موضوعی", descEn: "Open and thematic grants", filter: { types: ["grant", "thematic_grant", "starter_grant", "joint_grant"] } },
  { id: "thesis", icon: "graduation-cap", fa: "حمایت از پایان‌نامه و رساله", en: "Support for thesis or dissertation", descFa: "کارشناسی ارشد و دکتری", descEn: "Master's and PhD", filter: { types: ["master_thesis", "phd_thesis", "phd_position"] } },
  { id: "partner", icon: "handshake", fa: "یافتن شریک پژوهشی", en: "Find a research partner", descFa: "جذب شریک و همکاری", descEn: "Partner search and collaboration", filter: { types: ["partner_search", "joint_grant", "international_collab", "industry_collab"] } },
  { id: "postdoc", icon: "rocket", fa: "فرصت پسادکتری", en: "Postdoctoral opportunity", descFa: "پسادکتری و موقعیت پژوهشی", descEn: "Postdoc and research positions", filter: { types: ["postdoc", "phd_position"] } },
  { id: "fellowship", icon: "telescope", fa: "فرصت مطالعاتی", en: "Research fellowship / sabbatical", descFa: "فرصت مطالعاتی و سفر", descEn: "Fellowships and travel", filter: { types: ["fellowship", "research_travel"] } },
  { id: "equipment", icon: "layers", fa: "دسترسی به تجهیزات و زیرساخت", en: "Access equipment and infrastructure", descFa: "تجهیزات، داده و محاسبات", descEn: "Equipment, data and computing", filter: { types: ["equipment_access", "data_access", "computing_access", "data_publication", "non_cash_support"] } },
  { id: "topic", icon: "compass", fa: "یافتن موضوع پژوهشی", en: "Find a research topic", descFa: "نیازهای پژوهشی", descEn: "Research needs", filter: { collection: "needs" } },
  { id: "challenge", icon: "sparkles", fa: "شرکت در چالش نوآوری", en: "Join an innovation challenge", descFa: "چالش‌ها و جایزه‌ها", descEn: "Challenges and prizes", filter: { types: ["innovation_challenge", "research_prize"] } },
  { id: "international", icon: "globe", fa: "پژوهش مشترک بین‌المللی", en: "International joint research", descFa: "همکاری بین‌المللی", descEn: "International collaboration", filter: { types: ["international_collab", "joint_grant", "consortium"] } },
];

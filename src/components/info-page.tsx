import Link from "next/link";
import { InfoSections, PageHeader } from "./ui";
import { LocalForm } from "./local-form";
import type { Locale } from "@/domain/types";

export type InfoKind =
  | "about"
  | "contact"
  | "help"
  | "faq"
  | "sources"
  | "coverage"
  | "methodology"
  | "privacy"
  | "terms"
  | "accessibility"
  | "correction"
  | "submit"
  | "suggest-link"
  | "report";

interface Content {
  title: string;
  description: string;
  sections: Array<{ heading: string; body: string; bullets?: string[] }>;
}

const content: Record<InfoKind, Record<Locale, Content>> = {
  about: {
    fa: { title: "درباره پژوه‌نما", description: "سامانه‌ای برای کشف، بررسی و پیگیری فرصت‌های پژوهشی.", sections: [{ heading: "مأموریت", body: "پژوه‌نما به پژوهشگر کمک می‌کند فرصت مناسب را پیدا کند، شرایط را بسنجد و تصمیم آگاهانه برای اقدام در مرجع رسمی بگیرد." }, { heading: "نسخه فعلی", body: "این نسخه فقط فرانت‌اند نمایشی است؛ داده‌ها فرضی‌اند و هیچ اتصال زنده، احراز هویت یا پایگاه‌داده‌ای وجود ندارد." }] },
    en: { title: "About PajouhNama", description: "A platform for discovering, reviewing, and tracking research opportunities.", sections: [{ heading: "Mission", body: "PajouhNama helps researchers find relevant opportunities, review conditions, and make an informed decision through the official source." }, { heading: "Current version", body: "This is a frontend-only demo with fictional data. It has no live connection, authentication, or database." }] },
  },
  contact: {
    fa: { title: "تماس با ما", description: "برای آزمون فرم تماس، پیام را در همین مرورگر ثبت کنید.", sections: [{ heading: "محدودیت نسخه", body: "هیچ ایمیل واقعی ارسال نمی‌شود و اطلاعات تماس رسمی ساختگی تولید نشده است." }] },
    en: { title: "Contact us", description: "Use the demo form to store a message in this browser.", sections: [{ heading: "Version limitation", body: "No real email is sent and no fictitious official contact details are generated." }] },
  },
  help: {
    fa: { title: "راهنای استفاده", description: "از جست‌وجو تا اقدام در مرجع رسمی.", sections: [{ heading: "جست‌وجو و فیلتر", body: "عبارت را به فارسی یا انگلیسی وارد کنید و فیلترهای کشور، رشته، نوع فرصت و بازه مهلت را ترکیب کنید.", bullets: ["برای ذخیره فرصت وارد حساب نیاز نیست.", "برای مقایسه حداقل دو فرصت انتخاب کنید.", "سررسید شخصی را از مهلت رسمی جدا نگه دارید."] }, { heading: "ذخیره و برنامه‌ریز", body: "ذخیره‌ها، وظایف و پروفایل در localStorage مرورگر نگهداری می‌شوند." }] },
    en: { title: "User guide", description: "From search to action through the official source.", sections: [{ heading: "Search and filters", body: "Enter a Persian or English query and combine country, discipline, type, and deadline filters.", bullets: ["No account is needed to save opportunities.", "Select at least two opportunities to compare.", "Keep personal due dates separate from official deadlines."] }, { heading: "Save and plan", body: "Saved items, tasks, and profile data are stored in browser localStorage." }] },
  },
  faq: {
    fa: { title: "پرسش‌های متداول", description: "پاسخ‌های کوتاه درباره نسخه نمایشی.", sections: [{ heading: "داده‌ها واقعی‌اند؟", body: "خیر. تمام فرصت‌ها، مبالغ، تاریخ‌ها و سازمان‌های این نسخه فرضی‌اند." }, { heading: "آیا درخواست ارسال می‌شود؟", body: "خیر. اقدام نهایی باید در مرجع رسمی انجام شود و کلیک روی لینک، ارسال درخواست را ثبت نمی‌کند." }, { heading: "داده من کجا می‌ماند؟", body: "در localStorage همین مرورگر؛ با پاک کردن داده سایت از بین می‌رود." }] },
    en: { title: "Frequently asked questions", description: "Short answers about this demo version.", sections: [{ heading: "Is the data real?", body: "No. All opportunities, amounts, dates, and organizations in this version are fictional." }, { heading: "Is an application sent?", body: "No. Apply through the official source; clicking a link does not record a submission." }, { heading: "Where is my data?", body: "In this browser's localStorage; clearing site data removes it." }] },
  },
  sources: {
    fa: { title: "منابع و شفافیت", description: "منابع نامزد بررسی، بدون ادعای اتصال زنده.", sections: [{ heading: "منابع نمونه", body: "نام منابع واقعی فقط برای برنامه‌ریزی آینده در مدل داده پیش‌بینی شده است؛ رکوردهای فرصت فرضی به آن‌ها نسبت داده نمی‌شود.", bullets: ["nan.ac — نامزد بررسی، بدون اتصال زنده", "INSF — نامزد بررسی", "EU Funding & Tenders — نامزد بررسی", "Grants.gov — نامزد بررسی"] }, { heading: "محدودیت", body: "عمومی بودن یک صفحه به معنای مجوز بازنشر نیست و هیچ خزنده‌ای در این نسخه اجرا نمی‌شود." }] },
    en: { title: "Sources and transparency", description: "Candidate sources without a live connection claim.", sections: [{ heading: "Sample sources", body: "Real source names are reserved for future data modeling; fictional opportunity records are not attributed to them.", bullets: ["nan.ac — candidate, no live connection", "INSF — candidate", "EU Funding & Tenders — candidate", "Grants.gov — candidate"] }, { heading: "Limitation", body: "A public page does not grant republication rights, and no crawler runs in this version." }] },
  },
  coverage: {
    fa: { title: "پوشش و محدودیت‌ها", description: "آمار پوشش فقط از داده نمونه فعلی محاسبه می‌شود.", sections: [{ heading: "دامنه نمونه", body: "۹۱ رکورد نمونه شامل فرصت، نیاز و آرشیو در چند کشور و حوزه پژوهشی وجود دارد.", bullets: ["۳۰+ رکورد مرتبط با ایران", "۳۰+ رکورد بین‌المللی", "۶ الگوی منبع متفاوت"] }, { heading: "ادعای پوشش", body: "این نسخه پوشش کامل منابع جهانی را ادعا نمی‌کند." }] },
    en: { title: "Coverage and limitations", description: "Coverage statistics are calculated only from the current sample.", sections: [{ heading: "Sample scope", body: "The dataset contains 91 sample records across opportunities, needs, and archives in multiple countries and fields.", bullets: ["30+ Iran-related records", "30+ international records", "6 different source patterns"] }, { heading: "Coverage claim", body: "This version does not claim complete coverage of global sources." }] },
  },
  methodology: {
    fa: { title: "روش‌شناسی و اعتماد", description: "قواعد نمایش داده و تفاوت اطلاعات تأییدشده با نامشخص.", sections: [{ heading: "قواعد کلیدی", body: "مهلت نامشخص به معنی پذیرش دائمی نیست، مبلغ نامشخص صفر نیست و لینک خراب به معنی لغوشدن فرصت نیست.", bullets: ["وضعیت پذیرش، اعتبار و دسترسی منبع جدا هستند.", "ترجمه ایجاد رکورد جدید نمی‌کند.", "داده متعارض به توصیه قطعی منجر نمی‌شود."] }, { heading: "فرایند تحریریه", body: "دریافت، استخراج، بازبینی و انتشار به‌عنوان فرایند آینده مستند شده و در این نسخه عملیاتی نیست." }] },
    en: { title: "Methodology and trust", description: "Rules for presenting data and distinguishing verified from unknown information.", sections: [{ heading: "Key rules", body: "Unknown deadlines do not mean rolling acceptance, unknown amounts do not mean zero, and broken links do not mean cancellation.", bullets: ["Acceptance, validity, and source availability are separate.", "Translation does not create a new record.", "Conflicting data does not lead to a definitive recommendation."] }, { heading: "Editorial process", body: "Intake, extraction, review, and publication are documented as a future process and are not operational here." }] },
  },
  privacy: {
    fa: { title: "حریم خصوصی", description: "داده شخصی این نسخه فقط در مرورگر شما نگهداری می‌شود.", sections: [{ heading: "ذخیره محلی", body: "ذخیره‌ها، وظایف، پروفایل و فرم‌های آزمایشی در localStorage نگه داشته می‌شوند.", bullets: ["برای خروجی یا پاک کردن از تنظیمات استفاده کنید.", "اطلاعات حساس واقعی وارد نکنید.", "هیچ داده شخصی در لینک اشتراک عمومی قرار نمی‌گیرد."] }, { heading: "انتقال داده", body: "این نسخه هیچ سرویس تحلیلی یا ارسال داده به بک‌اند ندارد." }] },
    en: { title: "Privacy", description: "Personal data in this version is stored only in your browser.", sections: [{ heading: "Local storage", body: "Saved items, tasks, profile data, and demo forms are kept in localStorage.", bullets: ["Use Settings to export or clear data.", "Do not enter sensitive real information.", "Private data is never placed in a public share link."] }, { heading: "Data transfer", body: "This version has no analytics service or backend data transfer." }] },
  },
  terms: {
    fa: { title: "شرایط استفاده", description: "پیش‌نویس قابل بررسی برای نسخه نمایشی.", sections: [{ heading: "سلب مسئولیت داده", body: "اطلاعات نمونه برای آزمون رابط هستند و نباید مبنای اقدام واقعی قرار گیرند.", bullets: ["هیچ تضمین پذیرش یا تأمین مالی وجود ندارد.", "مسئولیت بررسی منبع رسمی با کاربر است.", "متن حقوقی نهایی نیازمند بازبینی حقوقی است."] }] },
    en: { title: "Terms of use", description: "A review draft for the demo version.", sections: [{ heading: "Data disclaimer", body: "Sample information is for interface testing and must not be used as a basis for real action.", bullets: ["There is no guarantee of acceptance or funding.", "Users are responsible for checking the official source.", "Final legal text requires legal review."] }] },
  },
  accessibility: {
    fa: { title: "دسترس‌پذیری", description: "تلاش برای رعایت WCAG 2.2 AA در نسخه فعلی.", sections: [{ heading: "امکانات فعلی", body: "ناوبری با صفحه‌کلید، لینک پرش به محتوا، تمرکز visible، برچسب فرم‌ها و حمایت از کاهش حرکت در CSS در نظر گرفته شده است.", bullets: ["آزمون کامل صفحه‌خوان هنوز انجام نشده است.", "گزارش axe و آزمون دستی remaining است."] }, { heading: "بازخورد", body: "برای گزارش مانع دسترس‌پذیری از فرم گزارش خطا استفاده کنید." }] },
    en: { title: "Accessibility", description: "Efforts toward WCAG 2.2 AA in the current version.", sections: [{ heading: "Current features", body: "Keyboard navigation, a skip link, visible focus, form labels, and reduced-motion CSS are included.", bullets: ["Full screen-reader testing has not been completed.", "axe and manual audits remain."] }, { heading: "Feedback", body: "Use the error report form to report an accessibility barrier." }] },
  },
  correction: {
    fa: { title: "درخواست اصلاح یا حذف", description: "درخواست را به‌صورت محلی ثبت کنید؛ ارسال به تحریریه انجام نمی‌شود.", sections: [{ heading: "چه چیزی را می‌توانید گزارش کنید؟", body: "عنوان، ترجمه، مبلغ، ارز، مهلت، شرایط، جغرافیا، لینک یا حقوق انتشار.", bullets: ["لینک مدرک را در صورت وجود وارد کنید.", "شناسه پیگیری آزمایشی فقط در همین مرورگر معتبر است."] }] },
    en: { title: "Correction or removal request", description: "Register a request locally; it is not sent to an editorial team.", sections: [{ heading: "What can you report?", body: "Title, translation, amount, currency, deadline, conditions, geography, link, or copyright.", bullets: ["Include a evidence link when available.", "The demo tracking ID is valid only in this browser."] }] },
  },
  submit: { fa: { title: "معرفی فرصت", description: "فرم عمومی پیشنهاد فرصت، بدون پنل مدیریت.", sections: [] }, en: { title: "Suggest an opportunity", description: "Public opportunity suggestion form, not an admin panel.", sections: [] } },
  "suggest-link": { fa: { title: "پیشنهاد لینک", description: "لینک رسمی را برای بررسی محلی پیشنهاد کنید.", sections: [] }, en: { title: "Suggest a link", description: "Suggest an official link for local review.", sections: [] } },
  report: { fa: { title: "گزارش خطا", description: "خطای داده را در این مرورگر ثبت کنید.", sections: [] }, en: { title: "Report an error", description: "Register a data error in this browser.", sections: [] } },
};

export function InfoRoute({ kind, locale }: { kind: InfoKind; locale: Locale }) {
  const fa = locale === "fa";
  const current = content[kind][locale];
  return <><PageHeader eyebrow={fa ? "پژوه‌نما" : "PajouhNama"} title={current.title} description={current.description} />{kind === "submit" || kind === "suggest-link" || kind === "report" || kind === "contact" ? <LocalForm kind={kind} locale={locale} /> : <InfoSections sections={current.sections} />}{kind === "help" && <div className="container content-section"><Link className="button button-outline" href={`/${locale}/search`}>{fa ? "رفتن به جست‌وجو" : "Go to search"}</Link></div>}</>;
}

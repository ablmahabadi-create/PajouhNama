import Link from "next/link";
import { countryByCode, label, organizationPath, relatedOpportunities } from "@/domain/catalog";
import { formatAmount, formatStatus, formatType } from "@/domain/format";
import { formatLongDate, formatShortDate } from "@/domain/date";
import type { ChangeEvent, Locale, Opportunity } from "@/domain/types";
import { CompareButton, SaveButton, ShareButton } from "./opportunity-actions";
import { DocumentChecklist, PersonalOpportunityActions } from "./workspace-extra";
import { Breadcrumbs, OpportunityGrid } from "./ui";

function safeHttp(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function changeDescription(value: ChangeEvent["description"], locale: Locale): string {
  if (!value) return "";
  if (typeof value === "string") return value;
  return label(value, locale);
}

function sourceAccessLabel(item: Opportunity, locale: Locale): string {
  const fa = locale === "fa";
  if (item.linkBroken) return fa ? "لینک خراب" : "Broken link";
  switch (item.sourceAccess) {
    case "available":
      return fa ? "در دسترس" : "Available";
    case "unavailable":
      return fa ? "در دسترس نیست" : "Unavailable";
    default:
      return fa ? "نامشخص" : "Unknown";
  }
}

function sourceNotice(item: Opportunity, locale: Locale): string {
  const fa = locale === "fa";
  if (item.linkBroken) {
    return fa
      ? "هشدار منبع: لینک منبع در آخرین بررسی خراب بود. این وضعیت به معنی لغو فراخوان نیست؛ رکورد حفظ می‌شود و وضعیت پذیرش جداگانه است."
      : "Source warning: the source link was broken at the last check. This does not mean the call is cancelled; the record is kept and acceptance status is separate.";
  }
  return fa
    ? "هشدار منبع: صفحه منبع در آخرین بررسی در دسترس نبود. این وضعیت به معنی لغو فراخوان نیست؛ رکورد حفظ می‌شود و وضعیت پذیرش جداگانه است."
    : "Source warning: the source page was unavailable at the last check. This does not mean the call is cancelled; the record is kept and acceptance status is separate.";
}

export function OpportunityDetail({ item, locale }: { item: Opportunity; locale: Locale }) {
  const fa = locale === "fa";
  const title = fa ? item.fa : item.en;
  const originalTitle = fa ? item.en : item.fa;
  const sourceUrl = safeHttp(item.officialAnnouncementUrl);
  const applicationUrl = safeHttp(item.applicationUrl);
  const country = countryByCode.get(item.country);
  const related = relatedOpportunities(item);
  const deadline = item.deadlineDate
    ? `${formatLongDate(item.deadlineDate, locale)} (${formatShortDate(item.deadlineDate, locale, "gregorian")})`
    : fa
      ? "مهلت اعلام نشده"
      : "Deadline not stated";
  return (
    <>
      <Breadcrumbs locale={locale} items={[{ href: `/${locale}/${item.recordType === "need" ? "needs" : "opportunities"}`, label: fa ? "فرصت‌ها" : "Opportunities" }, { label: title }]} />
      <header className="detail-hero">
        <div className="container">
          <div className="card-badges">
            <span className={`status-badge status-${item.acceptanceStatus}`}>{formatStatus(item.acceptanceStatus, locale)}</span>
            <span className="type-badge">{formatType(item.opportunityType, locale)}</span>
            <span className="type-badge">{fa ? "داده فرضی" : "Fictional demo data"}</span>
            {item.isExtended && <span className="type-badge">{fa ? "تمدیدشده" : "Extended"}</span>}
            {item.hasAmendment && <span className="type-badge">{fa ? "دارای اصلاحیه" : "Has amendment"}</span>}
          </div>
          <h1>{title}</h1>
          <p className="lead">{label(item.summary, locale)}</p>
          <p className="form-note">{fa ? `عنوان اصلی: ${originalTitle} · شناسه رسمی نمونه: ${item.officialId}` : `Original title: ${originalTitle} · Demo official ID: ${item.officialId}`}</p>
          <div className="detail-actions">
            <SaveButton id={item.id} />
            <CompareButton id={item.id} />
            <ShareButton title={title} locale={locale} />
            <Link className="button button-outline" href={`/${locale}/planner?opportunity=${item.id}`}>{fa ? "افزودن به برنامه‌ریز" : "Add to planner"}</Link>
            <Link className="button button-outline" href={`/${locale}/calendar?opportunity=${item.id}`}>{fa ? "افزودن به تقویم" : "Add to calendar"}</Link>
            {applicationUrl ? <a className="button button-primary" href={applicationUrl} target="_blank" rel="noopener noreferrer">{fa ? "باز کردن مسیر اقدام نمونه" : "Open sample application path"}</a> : <span className="button button-ghost" aria-disabled="true">{fa ? "مسیر اقدام اعلام نشده" : "Application path not stated"}</span>}
            {sourceUrl && <a className="button button-ghost" href={sourceUrl} target="_blank" rel="noopener noreferrer">{fa ? "منبع نمونه" : "Sample source"}</a>}
          </div>
          {(item.linkBroken || item.sourceAccess === "unavailable") && (
            <p className="field-error source-notice" role="alert" data-source-status={item.linkBroken ? "broken_link" : "unavailable"}>
              {sourceNotice(item, locale)}
            </p>
          )}
          {item.mandatoryPreRegistrationPassed && (
            <p className="field-error" role="alert">
              {fa
                ? "هشدار: پیش‌ثبت‌نام اجباری این فراخوان گذشته است. حتی با باز بودن مهلت پیشنهاد کامل، امکان اقدام جدید ممکن است وجود نداشته باشد."
                : "Warning: the mandatory pre-registration for this call has passed. Even if the full proposal deadline is still open, a new application may not be possible."}
            </p>
          )}
          {item.isExtended && item.previousDeadlineDate && (
            <p className="form-note">
              {fa
                ? `مهلت قبلی: ${formatShortDate(item.previousDeadlineDate, locale)} · مهلت جدید: ${formatShortDate(item.deadlineDate, locale)}${item.extensionDate ? ` · تاریخ اصلاحیه: ${formatShortDate(item.extensionDate, locale)}` : ""}`
                : `Previous deadline: ${formatShortDate(item.previousDeadlineDate, locale)} · New deadline: ${formatShortDate(item.deadlineDate, locale)}${item.extensionDate ? ` · Extended on: ${formatShortDate(item.extensionDate, locale)}` : ""}`}
            </p>
          )}
          {!applicationUrl && <p className="form-note">{fa ? "این رکورد نمونه مسیر قطعی برای اقدام ندارد؛ مشاهده آن به منزله واجد شرایط بودن نیست." : "This sample record has no definitive application path; viewing it does not establish eligibility."}</p>}
        </div>
      </header>
      <div className="detail-layout container content-section">
        <div className="detail-main">
          <PersonalOpportunityActions item={item} locale={locale} />
          <section className="panel" id="eligibility">
            <h2>{fa ? "تصمیم‌گیری و تناسب" : "Decision and fit"}</h2>
            <p>{fa ? "تناسب موضوعی با امکان اقدام متفاوت است. این رکورد نمونه بر اساس قواعد محلی قابل بررسی است و داوری قطعی صلاحیت را انجام نمی‌دهد." : "Topical fit is different from actionability. This sample can be reviewed with local rules; it does not make a definitive eligibility decision."}</p>
            <dl className="meta-list">
              <div><dt>{fa ? "وضعیت اقدام" : "Actionability"}</dt><dd>{item.isActionable ? (fa ? "قابلیت بررسی اقدام" : "Available for review") : (item.actionabilityReason || (fa ? "نیازمند بررسی" : "Needs review"))}</dd></div>
              <div><dt>{fa ? "نوع متقاضی" : "Applicant types"}</dt><dd>{item.eligibleApplicantTypes?.join(", ") || (fa ? "نامشخص" : "Unknown")}</dd></div>
              <div><dt>{fa ? "مرحله تحصیلی" : "Academic stages"}</dt><dd>{item.academicDegrees?.join(", ") || (fa ? "نامشخص" : "Unknown")}</dd></div>
              <div><dt>{fa ? "نیاز به شریک" : "Partner requirement"}</dt><dd>{item.partnerRequired || (fa ? "نامشخص" : "Unknown")}</dd></div>
            </dl>
          </section>
          <section className="panel">
            <h2>{fa ? "مسئله و هدف پژوهش" : "Research problem and objective"}</h2>
            <h3>{fa ? "شرح مسئله" : "Problem statement"}</h3><p>{label(item.problemStatement, locale) || label(item.summary, locale)}</p>
            <h3>{fa ? "هدف اصلی" : "Main objective"}</h3><p>{label(item.mainObjective, locale) || label(item.summary, locale)}</p>
            <h3>{fa ? "خروجی مورد انتظار" : "Expected outputs"}</h3><p>{label(item.expectedOutputs, locale) || (fa ? "در داده نمونه اعلام نشده" : "Not stated in the sample data")}</p>
            <h3>{fa ? "پرسش پژوهشی" : "Research question"}</h3><p>{label(item.researchQuestions, locale) || "—"}</p>
          </section>
          <section className="panel">
            <h2>{fa ? "اطلاعات مالی" : "Financial information"}</h2>
            <dl className="meta-list">
              <div><dt>{fa ? "حمایت هر پروژه" : "Funding per project"}</dt><dd>{formatAmount(item, locale)}</dd></div>
              <div><dt>{fa ? "بودجه کل برنامه" : "Total programme budget"}</dt><dd>{item.totalProgramBudget != null ? `${item.totalProgramBudget.toLocaleString(locale === "fa" ? "fa-IR" : "en-US")} ${item.currency || ""}` : (fa ? "اعلام نشده" : "Not stated")}</dd></div>
              <div><dt>{fa ? "مدت اجرا" : "Duration"}</dt><dd>{item.projectDurationMonths != null ? `${item.projectDurationMonths} ${fa ? "ماه" : "months"}` : (fa ? "اعلام نشده" : "Not stated")}</dd></div>
              <div><dt>{fa ? "مبنای مبلغ" : "Amount basis"}</dt><dd>{item.amountBasis || "—"}</dd></div>
            </dl>
          </section>
          <section className="panel">
            <h2>{fa ? "شرایط و جغرافیا" : "Eligibility and geography"}</h2>
            <dl className="meta-list">
              <div><dt>{fa ? "کشور حامی" : "Sponsor country"}</dt><dd>{country ? country[locale] : item.country}</dd></div>
              <div><dt>{fa ? "کشورهای میزبان" : "Host countries"}</dt><dd>{item.hostCountries?.join(", ") || (fa ? "نامشخص" : "Unknown")}</dd></div>
              <div><dt>{fa ? "کشورهای مجاز متقاضی" : "Eligible applicant countries"}</dt><dd>{item.eligibleApplicantCountries?.join(", ") || (fa ? "نامشخص" : "Unknown")}</dd></div>
              <div><dt>{fa ? "مشارکت بین‌المللی" : "International participation"}</dt><dd>{item.internationalParticipationAllowed === undefined ? (fa ? "نامشخص" : "Unknown") : item.internationalParticipationAllowed ? (fa ? "مجاز" : "Allowed") : (fa ? "محدود" : "Restricted")}</dd></div>
              <div><dt>{fa ? "وضعیت ایران" : "Iran status"}</dt><dd>{item.iranParticipation || item.iranExecution || (fa ? "نامشخص" : "Unknown")}</dd></div>
            </dl>
            {item.geographyNotes && <p>{label(item.geographyNotes, locale)}</p>}
          </section>
          <section className="panel">
            <h2>{fa ? "مدارک موردنیاز" : "Required documents"}</h2>
            {item.documents?.length ? <DocumentChecklist item={item} locale={locale} /> : <p>{fa ? "فهرست مدارک اعلام نشده" : "Document list not stated"}</p>}
          </section>
          <section className="panel">
            <h2>{fa ? "مراحل اقدام" : "Application steps"}</h2>
            {item.applicationSteps?.length ? <ol>{item.applicationSteps.map((step, index) => <li key={index}>{label(step, locale)}</li>)}</ol> : <p>{fa ? "مراحل اقدام در این نمونه اعلام نشده" : "Application steps are not stated in this sample"}</p>}
            {item.evaluationProcess && <p>{label(item.evaluationProcess, locale)}</p>}
          </section>
          <section className="panel">
            <h2>{fa ? "تاریخچه تغییرات نمونه" : "Sample change history"}</h2>
            {item.changes?.length ? <ul className="timeline">{item.changes.map((change) => <li key={change.id}><time>{change.occurredAt ? formatShortDate(change.occurredAt, locale) : "—"}</time><strong>{formatType(change.eventType, locale) !== change.eventType ? formatType(change.eventType, locale) : change.eventType}</strong>{change.changedField && <span> · {change.changedField}</span>}{(change.oldValue !== undefined && change.oldValue !== null) || (change.newValue !== undefined && change.newValue !== null) ? <p>{fa ? "مقدار قبلی" : "Previous"}: {String(change.oldValue ?? "—")} → {fa ? "مقدار جدید" : "New"}: {String(change.newValue ?? "—")}</p> : null}{changeDescription(change.description, locale) && <p>{changeDescription(change.description, locale)}</p>}</li>)}</ul> : <p>—</p>}
          </section>
        </div>
        <aside className="detail-sidebar">
          <section className="panel">
            <h2>{fa ? "اطلاعات کلیدی" : "Key information"}</h2>
            <dl className="meta-list">
              <div><dt>{fa ? "حامی" : "Sponsor"}</dt><dd>{item.sponsor ? <Link href={organizationPath(item.sponsor, locale)}>{item.sponsor[locale]}</Link> : item.sponsorId}</dd></div>
              <div><dt>{fa ? "رشته" : "Discipline"}</dt><dd>{item.discipline ? <Link href={`/${locale}/discipline/${item.discipline.id}`}>{item.discipline[locale]}</Link> : item.primaryDiscipline}</dd></div>
              <div><dt>{fa ? "مهلت" : "Deadline"}</dt><dd>{deadline}</dd></div>
              <div><dt>{fa ? "آخرین بررسی" : "Last reviewed"}</dt><dd>{item.lastReviewedAt ? formatShortDate(item.lastReviewedAt, locale) : (fa ? "نامشخص" : "Unknown")}</dd></div>
              <div><dt>{fa ? "وضعیت اعتبار" : "Data validity"}</dt><dd>{formatStatus(item.dataValidity, locale)}</dd></div>
              <div><dt>{fa ? "دسترسی به منبع" : "Source access"}</dt><dd>{sourceAccessLabel(item, locale)}</dd></div>
              <div><dt>{fa ? "زبان proposal" : "Proposal language"}</dt><dd>{item.acceptedProposalLanguages?.join(", ") || "—"}</dd></div>
            </dl>
          </section>
          <section className="panel">
            <h2>{fa ? "منبع و محدودیت" : "Source and limitations"}</h2>
            <p>{fa ? "تمام لینک‌ها و سازمان‌ها در این نسخه فرضی‌اند. برای اقدام واقعی باید منبع رسمی و شرایط را جداگانه بررسی کنید." : "All links and organizations in this version are fictional. Verify the official source and conditions separately before applying."}</p>
            {item.contactEmail && <p>{fa ? "تماس نمونه" : "Sample contact"}: <a href={`mailto:${item.contactEmail}`}>{item.contactEmail}</a></p>}
          </section>
        </aside>
      </div>
      {related.length > 0 && <section className="section-sm container"><div className="section-head"><h2>{fa ? "فرصت‌های مرتبط" : "Related opportunities"}</h2></div><OpportunityGrid items={related} locale={locale} emptyTitle="" /></section>}
    </>
  );
}

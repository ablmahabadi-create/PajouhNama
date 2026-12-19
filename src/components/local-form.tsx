"use client";

import * as React from "react";
import type { z } from "zod";
import type { Locale } from "@/domain/types";
import {
  contactSchema,
  errorReportSchema,
  linkSuggestionSchema,
  opportunitySuggestionSchema,
} from "@/domain/validation";

type FormKind = "submit" | "suggest-link" | "report" | "contact";

interface LocalFormProps {
  kind: FormKind;
  locale: Locale;
}

interface Submission {
  id: string;
  kind: FormKind;
  createdAt: string;
  values: Record<string, string>;
}

function errorMessage(kind: FormKind, issue: z.ZodIssue, locale: Locale): string {
  const fa = locale === "fa";
  const field = String(issue.path[0] || "");
  if (field === "url") return fa ? "نشانی باید معتبر و با http یا https شروع شود." : "Enter a valid http(s) URL.";
  if (field === "email") return fa ? "نشانی ایمیل معتبر نیست." : "Enter a valid email address.";
  if (field === "type") return fa ? "نوع گزارش را انتخاب کنید." : "Select a report type.";
  if (field === "description" || field === "message") return fa ? "این فیلد الزامی است." : "This field is required.";
  return fa ? "اطلاعات فرم را بازبینی کنید." : `Check the form: ${issue.message}`;
}

export function LocalForm({ kind, locale }: LocalFormProps) {
  const fa = locale === "fa";
  const [values, setValues] = React.useState<Record<string, string>>({});
  const [error, setError] = React.useState("");
  const [submissionId, setSubmissionId] = React.useState("");

  const update = (key: string, value: string) => setValues((current) => ({ ...current, [key]: value }));
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const result =
      kind === "submit"
        ? opportunitySuggestionSchema.safeParse(values)
        : kind === "suggest-link"
          ? linkSuggestionSchema.safeParse(values)
          : kind === "report"
            ? errorReportSchema.safeParse(values)
            : contactSchema.safeParse(values);
    if (!result.success) {
      setError(errorMessage(kind, result.error.issues[0], locale));
      return;
    }
    const id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `local-${Date.now()}`;
    const submission: Submission = { id, kind, createdAt: new Date().toISOString(), values };
    try {
      const existing = JSON.parse(window.localStorage.getItem("pn2:submissions") || "[]") as unknown;
      const list = Array.isArray(existing) ? existing : [];
      window.localStorage.setItem("pn2:submissions", JSON.stringify([...list, submission]));
    } catch {
      // Keep the confirmation honest even if browser storage is unavailable.
    }
    setSubmissionId(id);
    setError("");
  };

  const title = kind === "submit" ? (fa ? "معرفی فرصت پژوهشی" : "Suggest a research opportunity") : kind === "suggest-link" ? (fa ? "پیشنهاد لینک" : "Suggest a link") : kind === "report" ? (fa ? "گزارش خطا" : "Report an error") : (fa ? "تماس با ما" : "Contact us");
  return <section className="panel container content-section"><h2>{title}</h2><p className="form-note">{fa ? "این فرم فقط در نسخه آزمایشی، داده را در همین مرورگر نگه می‌دارد. ارسال به تحریریه یا سرور انجام نمی‌شود." : "This demo form stores data only in this browser. It does not send anything to an editorial team or server."}</p>{submissionId ? <div role="status" className="form-note"><strong>{fa ? "در این مرورگر ذخیره شد." : "Saved in this browser."}</strong><p>{fa ? `شناسه آزمایشی: ${submissionId}` : `Demo ID: ${submissionId}`}</p><button type="button" className="button button-ghost" onClick={() => { setSubmissionId(""); setValues({}); }}>{fa ? "ثبت مورد جدید" : "Submit another"}</button></div> : <form onSubmit={submit} className="form-grid" noValidate>
    {(kind === "submit" || kind === "suggest-link" || kind === "report") && <div className="field field-full"><label htmlFor={`${kind}-url`}>{fa ? "لینک رسمی" : "Official link"} *</label><input id={`${kind}-url`} className="input" type="url" value={values.url || ""} onChange={(event) => update("url", event.target.value)} /></div>}
    {kind === "submit" && <><div className="field"><label htmlFor="submit-title">{fa ? "عنوان" : "Title"}</label><input id="submit-title" className="input" value={values.title || ""} onChange={(event) => update("title", event.target.value)} /></div><div className="field"><label htmlFor="submit-organization">{fa ? "نام سازمان" : "Organization"}</label><input id="submit-organization" className="input" value={values.organization || ""} onChange={(event) => update("organization", event.target.value)} /></div><div className="field field-full"><label htmlFor="submit-summary">{fa ? "توضیح کوتاه" : "Short description"}</label><textarea id="submit-summary" className="textarea" value={values.summary || ""} onChange={(event) => update("summary", event.target.value)} /></div></>}
    {kind === "report" && <><div className="field"><label htmlFor="report-type">{fa ? "نوع گزارش" : "Report type"} *</label><select id="report-type" className="select" value={values.type || ""} onChange={(event) => update("type", event.target.value)}><option value="">{fa ? "انتخاب کنید" : "Select"}</option><option value="title">{fa ? "عنوان اشتباه" : "Incorrect title"}</option><option value="deadline">{fa ? "مهلت" : "Deadline"}</option><option value="link">{fa ? "لینک خراب" : "Broken link"}</option><option value="other">{fa ? "سایر" : "Other"}</option></select></div><div className="field field-full"><label htmlFor="report-description">{fa ? "توضیح" : "Description"} *</label><textarea id="report-description" className="textarea" value={values.description || ""} onChange={(event) => update("description", event.target.value)} /></div></>}
    {(kind === "contact" || kind === "submit" || kind === "suggest-link") && <div className="field"><label htmlFor={`${kind}-email`}>{kind === "contact" ? (fa ? "ایمیل" : "Email") : (fa ? "ایمیل (اختیاری)" : "Email (optional)")}{kind === "contact" ? " *" : ""}</label><input id={`${kind}-email`} className="input" type="email" value={values.email || ""} onChange={(event) => update("email", event.target.value)} /></div>}
    {kind === "contact" && <div className="field field-full"><label htmlFor="contact-message">{fa ? "پیام" : "Message"} *</label><textarea id="contact-message" className="textarea" value={values.message || ""} onChange={(event) => update("message", event.target.value)} /></div>}
    {error && <p className="field-error field-full" role="alert">{error}</p>}
    <div className="form-actions field-full"><button className="button button-primary" type="submit">{fa ? "ذخیره محلی" : "Save locally"}</button></div>
  </form>}</section>;
}

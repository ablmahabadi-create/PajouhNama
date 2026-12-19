"use client";

import Link from "next/link";
import { useWorkspace } from "@/components/workspace-provider";

export default function LocaleNotFound() {
  const { locale } = useWorkspace();
  const fa = locale === "fa";
  return <section className="container content-section"><div className="empty-state"><span className="empty-icon" aria-hidden="true">404</span><h1>{fa ? "صفحه پیدا نشد" : "Page not found"}</h1><p>{fa ? "نشانی واردشده وجود ندارد یا جابه‌جا شده است." : "The address does not exist or has moved."}</p><Link className="button button-primary" href={`/${locale}`}>{fa ? "بازگشت به خانه" : "Back to home"}</Link></div></section>;
}

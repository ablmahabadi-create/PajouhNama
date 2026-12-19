import type { Metadata } from "next";
import { localizedMetadata } from "@/domain/site";
import { notFound } from "next/navigation";
import { PlannerView } from "@/components/workspace-pages";
import { PageHeader } from "@/components/ui";
import { opportunities } from "@/domain/catalog";
import { isLocale } from "@/i18n";

export default async function PlannerPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [{ locale: rawLocale }, query] = await Promise.all([params, searchParams]);
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const fa = locale === "fa";
  const initialOpportunityId = typeof query.opportunity === "string" ? query.opportunity : "";
  return <><PageHeader eyebrow={fa ? "مدیریت اقدام" : "Action management"} title={fa ? "برنامه‌ریز پژوهش" : "Research planner"} description={fa ? "وظایف و سررسید شخصی را جدا از مهلت رسمی فرصت نگهداری کنید." : "Keep personal tasks and due dates separate from official opportunity deadlines."} /><PlannerView items={opportunities} locale={locale} initialOpportunityId={initialOpportunityId} /></>;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : "fa";
  return localizedMetadata(locale, "/planner", locale === "fa" ? "برنامه‌ریز اقدام" : "Action planner", locale === "fa" ? "نسخه نمایشی پژوه‌نما با داده‌های فرضی؛ بدون بک‌اند و اتصال زنده." : "PajouhNama demo with fictional data; no backend or live connection.");
}

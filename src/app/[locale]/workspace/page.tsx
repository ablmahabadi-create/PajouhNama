import type { Metadata } from "next";
import { localizedMetadata } from "@/domain/site";
import { notFound } from "next/navigation";
import { WorkspaceOverview } from "@/components/workspace-pages";
import { PageHeader } from "@/components/ui";
import { opportunities } from "@/domain/catalog";
import { isLocale } from "@/i18n";

export default async function WorkspacePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const fa = locale === "fa";
  return <><PageHeader eyebrow={fa ? "میز کار پژوهشگر" : "Researcher workspace"} title={fa ? "فضای کاری من" : "My workspace"} description={fa ? "ذخیره‌ها، مقایسه، وظایف و پروفایل پژوهشی را در یک نقطه ببینید." : "See saved items, comparisons, tasks, and your research profile in one place."} /><WorkspaceOverview items={opportunities} locale={locale} /></>;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : "fa";
  return localizedMetadata(locale, "/workspace", locale === "fa" ? "فضای کاری من" : "My workspace", locale === "fa" ? "نسخه نمایشی پژوه‌نما با داده‌های فرضی؛ بدون بک‌اند و اتصال زنده." : "PajouhNama demo with fictional data; no backend or live connection.");
}

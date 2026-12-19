import { Suspense } from "react";
import { notFound } from "next/navigation";
import { LegacyOpportunityRedirect } from "@/components/legacy-opportunity-redirect";
import { isLocale } from "@/i18n";

export default async function LegacyOpportunityPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  return <Suspense fallback={null}><LegacyOpportunityRedirect locale={rawLocale} /></Suspense>;
}

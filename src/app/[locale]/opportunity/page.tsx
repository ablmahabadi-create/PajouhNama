import { redirect } from "next/navigation";
import { getOpportunity, opportunityPath } from "@/domain/catalog";
import { isLocale } from "@/i18n";

export default async function LegacyOpportunityPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  if (!isLocale(locale)) redirect("/fa");
  const id = typeof query.id === "string" ? query.id : "";
  const item = id ? getOpportunity(id) : undefined;
  if (item) redirect(opportunityPath(item, locale));
  redirect(`/${locale}/opportunities`);
}

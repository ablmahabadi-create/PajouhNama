import * as React from "react";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import type { Locale } from "@/i18n";
import { getOpportunityById } from "@/services/search-service";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { opportunityFilterSchema } from "@/domain/validation";

export default function OpportunityPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = React.use(params);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const t = useTranslations();

  const { id } = useParams<{ id: string }>();
  const opp = getOpportunityById(id);

  if (!opp) {
    return (
      <section>
        <h1>{t("common.notFound")}</h1>
        <p>{t("common.opportunityNotFound")}</p>
      </section>
    );
  }

  // Parse filter params from URL
  const filterParams = {
    query: searchParams.get("q") || "",
    discipline: searchParams.getAll("discipline"),
    country: searchParams.getAll("country"),
    status: searchParams.getAll("status"),
  };

  const { register, handleSubmit, watch, reset } = useForm({
    defaultValues: {
      query: filterParams.query,
    },
  });

  const onSubmit = (data: any) => {
    const params = new URLSearchParams();
    if (data.query) params.set("q", data.query);
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <section className="opportunity-page">
      <header className="opportunity-header">
        <h1>{opp.title}{locale === "fa" ? ` (${opp.titleFa || ""})` : ""}</h1>
        <nav aria-label="opportunity filters">
          <ul>
            <li>
              <strong>{t("common.organization")}:</strong> {opp.organization}{locale === "fa" ? ` (${opp.nameFa || ""})` : ""}
            </li>
            <li>
              <strong>{t("common.country")}:</strong> {opp.country}{locale === "fa" ? ` (${opp.countryFa || ""})` : ""}
            </li>
            <li>
              <strong>{t("common.discipline")}:</strong> {opp.discipline}{locale === "fa" ? ` (${opp.disciplineFa || ""})` : ""}
            </li>
          </ul>
        </nav>
      </header>

      <main className="opportunity-main">
        <section className="opportunity-summary">
          <h2>{t("opportunity.summary")}</h2>
          <p>{opp.summary}{locale === "fa" ? ` || ${opp.summaryFa || ""}` : ""}</p>
        </section>

        <section className="opportunity-meta">
          <div className="meta-row">
            <span>{t("opportunity.funder")}:</span>
            <span>{opp.funder || "-"};</span>
          </div>
          <div className="meta-row">
            <span>{t("opportunity.amount")}:</span>
            <span>{opp.amount || "-"} {opp.currency || ""}</span>
          </div>
          <div className="meta-row">
            <span>{t("opportunity.deadline")}:</span>
            <span>{opp.deadline ? new Date(opp.deadline).toLocaleDateString(locale === "fa" ? "fa-IR" : "en-US") : "-"};</span>
          </div>
          <div className="meta-row">
            <span>{t("opportunity.status")}:</span>
            <span>{opp.status}</span>
          </div>
        </section>

        {opp.documents?.length > 0 && (
          <section className="opportunity-documents">
            <h2>{t("opportunity.documents")}</h2>
            <ul>
              {opp.documents.map((doc) => (
                <li key={doc}>{doc}</li>
              ))}
            </ul>
          </section>
        )}

        <section className="opportunity-eligibility">
          <h2>{t("opportunity.eligibility")}</h2>
          <ul>
            {opp.eligibilityTags?.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        </section>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="opportunity-actions"
        >
          <button type="submit">{t("common.applyNow")}</button>
        </form>
      </main>
    </section>
  );
}
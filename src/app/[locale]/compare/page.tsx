import * as React from "react";
import { useParams, usePathname, useSearchParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import type { Locale } from "@/i18n";
import { searchOpportunities } from "@/services/search-service";
import type { FilterState } from "@/domain/models";

export default function ComparePage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = React.use(params);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const t = useTranslations();

  // Get IDs from URL
  const ids = searchParams.getAll("id");
  const [firstId, secondId] = ids.length >= 2 ? [ids[0], ids[1]] : [ids[0] || "", ""];

  // Load opportunities
  const [opp1, opp2] = React.useState<typeof getOpportunityById("")[]>(() => {
    if (firstId) return [getOpportunityById(firstId), null];
    return [null, null];
  });

  React.useEffect(() => {
    if (firstId) {
      const opp = getOpportunityById(firstId);
      // Also load second if available
      if (secondId) {
        router.push(`${pathname}?id=${firstId}&id=${secondId}`);
      }
    }
  }, [firstId, secondId, pathname]);

  return (
    <section className="compare-page">
      <header className="compare-header">
        <h1>{t("common.compare")}</h1>
        {firstId || secondId ? (
          <p>{t("compare.selectTwoOpportunities")}</p>
        ) : (
          <p>{t("compare.noOpportunitiesSelected")}</p>
        )}
      </header>

      {!firstId && !secondId ? (
        <p>{t("compare.pleaseSelectTwo")}</p>
      ) : opp1 || opp2 ? (
        <div className="compare-grid">
          {opp1 && (
            <div className="compare-card">
              <h3>{opp1.title}{locale === "fa" ? ` (${opp1.titleFa || ""})` : ""}</h3>
              <p>{opp1.summary}{locale === "fa" ? ` || ${opp1.summaryFa || ""}` : ""}</p>
              <dl>
                <dt>{t("common.organization")}:</dt>
                <dd>{opp1.organization}</dd>
                <dt>{t("common.country")}:</dt>
                <dd>{opp1.country}</dd>
                <dt>{t("common.discipline")}:</dt>
                <dd>{opp1.discipline}</dd>
                <dt>{t("opportunity.amount")}:</dt>
                <dd>{opp1.amount} {opp1.currency}</dd>
                <dt>{t("opportunity.deadline")}:</dt>
                <dd>{opp1.deadline ? new Date(opp1.deadline).toLocaleDateString() : "-"}</dd>
              </dl>
            </div>
          )}

          {opp2 && (
            <div className="compare-card">
              <h3>{opp2.title}{locale === "fa" ? ` (${opp2.titleFa || ""})` : ""}</h3>
              <p>{opp2.summary}{locale === "fa" ? ` || ${opp2.summaryFa || ""}` : ""}</p>
              <dl>
                <dt>{t("common.organization")}:</dt>
                <dd>{opp2.organization}</dd>
                <dt>{t("common.country")}:</dt>
                <dd>{opp2.country}</dd>
                <dt>{t("common.discipline")}:</dt>
                <dd>{opp2.discipline}</dd>
                <dt>{t("opportunity.amount")}:</dt>
                <dd>{opp2.amount} {opp2.currency}</dd>
                <dt>{t("opportunity.deadline")}:</dt>
                <dd>{opp2.deadline ? new Date(opp2.deadline).toLocaleDateString() : "-"}</dd>
              </dl>
            </end>
          )}
        </div>

        <section className="compare-differences">
          <h2>{t("compare.differences")}</h2>
          <ul>
            <li>{t("compare.deadlineComparison", {
              d1: opp1?.deadline ? new Date(opp1.deadline).toLocaleDateString() : "N/A",
              d2: opp2?.deadline ? new Date(opp2.deadline).toLocaleDateString() : "N/A",
            })}</li>
            <li>{t("compare.amountComparison", {
              a1: opp1?.amount || "0",
              a2: opp2?.amount || "0",
            })}</li>
          </ul>
        </section>
      ) : (
        <p>{t("compare.loadingData")}</p>
      )}
    </section>
  );
}
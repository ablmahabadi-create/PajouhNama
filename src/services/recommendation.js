// Rule-based recommendations with explicit reasons (§35). No fake match scores.
import { opportunities } from "../data/opportunities.js";
import { disciplineById } from "../data/disciplines.js";
import { organizationById } from "../data/organizations.js";
import { countryLabel } from "../data/countries.js";
import { OPPORTUNITY_TYPES, SUPPORT_TYPES } from "../data/catalogs.js";

export function getRecommendations(profile = {}, personal = {}, lang = "fa") {
  if (profile.recommendationsEnabled === false) return [];
  const hidden = new Set((personal.recommendationFeedback || []).filter((f) => f.action === "irrelevant").map((f) => f.opportunityId));
  const favKeywords = (profile.favoriteKeywords || []).map((k) => String(k).toLowerCase());
  const blocked = (profile.blockedKeywords || []).map((k) => String(k).toLowerCase());
  const areas = [profile.mainDisciplineId, ...(profile.subDisciplineIds || []), ...(profile.researchAreas || [])].filter(Boolean);
  const countries = profile.preferredCountries || [];
  const supports = profile.preferredSupportTypes || [];
  const types = profile.preferredOpportunityTypes || [];
  if (!areas.length && !favKeywords.length && !countries.length && !supports.length && !types.length) return [];

  const savedIds = new Set(Object.entries(personal.saved || {}).filter(([, v]) => v.isSaved).map(([k]) => k));
  const savedDisciplines = new Set(
    opportunities.filter((r) => savedIds.has(r.id)).map((r) => r.primaryDiscipline),
  );

  const results = [];
  for (const r of opportunities) {
    if (r.canonicalId) continue;
    if (r.recordType !== "opportunity") continue;
    if (!["open", "upcoming", "rolling"].includes(r.collection)) continue;
    if (r.recordType === "opportunity" && r.internationalParticipationAllowed === false && !areas.length) continue;
    const reasons = [];
    let score = 0;
    const text = `${r.fa} ${r.en} ${(r.keywordsFa || []).join(" ")} ${(r.keywordsEn || []).join(" ")}`.toLowerCase();
    if (blocked.some((k) => k && text.includes(k))) continue;
    if (r.primaryDiscipline && areas.includes(r.primaryDiscipline)) {
      const d = disciplineById[r.primaryDiscipline];
      reasons.push({ fa: `رشته اصلی با علاقه شما (${d?.fa || r.primaryDiscipline}) هم‌راستاست.`, en: `Main discipline matches your interest (${d?.en || r.primaryDiscipline}).` });
      score += 4;
    } else if ((r.secondaryDisciplines || []).some((d) => areas.includes(d)) || (r.subDisciplines || []).some((d) => areas.includes(d))) {
      reasons.push({ fa: "یکی از رشته‌های فرعی یا زیررشته‌ها با علاقه شما هم‌راستاست.", en: "A secondary discipline or subfield matches your interest." });
      score += 2;
    }
    const kwHits = favKeywords.filter((k) => k && text.includes(k));
    if (kwHits.length) {
      reasons.push({ fa: `کلیدواژه موردعلاقه شما («${kwHits.slice(0, 2).join("»، «")}») در این فرصت آمده است.`, en: `Your favorite keyword (${kwHits.slice(0, 2).join(", ")}) appears in this opportunity.` });
      score += 3 * Math.min(kwHits.length, 2);
    }
    if (countries.includes(r.country)) {
      reasons.push({ fa: `کشور حامی (${countryLabel(r.country, lang)}) در کشورهای موردعلاقه شماست.`, en: `Sponsor country (${countryLabel(r.country, lang)}) is in your preferred countries.` });
      score += 1;
    }
    if (supports.includes(r.supportType)) {
      reasons.push({ fa: `نوع حمایت (${SUPPORT_TYPES[r.supportType]?.[lang] || r.supportType}) با ترجیح شما سازگار است.`, en: `Support type (${SUPPORT_TYPES[r.supportType]?.[lang] || r.supportType}) fits your preference.` });
      score += 1;
    }
    if (types.includes(r.opportunityType)) {
      reasons.push({ fa: `نوع فرصت (${OPPORTUNITY_TYPES[r.opportunityType]?.[lang] || r.opportunityType}) را ترجیح داده‌اید.`, en: `You preferred this opportunity type (${OPPORTUNITY_TYPES[r.opportunityType]?.[lang] || r.opportunityType}).` });
      score += 1;
    }
    if (savedDisciplines.has(r.primaryDiscipline) && !areas.includes(r.primaryDiscipline)) {
      reasons.push({ fa: "در رشته فرصت‌هایی که قبلاً ذخیره کرده‌اید قرار دارد.", en: "In a discipline of opportunities you saved before." });
      score += 1;
    }
    if (!reasons.length) continue;
    if (hidden.has(r.id)) continue;
    results.push({ record: r, reasons, score });
  }
  return results.sort((a, b) => b.score - a.score || (a.record.daysLeft ?? 9999) - (b.record.daysLeft ?? 9999)).slice(0, 8);
}

export const recommendationService = {
  async get(profile, personal, lang) {
    await Promise.resolve();
    return getRecommendations(profile, personal, lang);
  },
};

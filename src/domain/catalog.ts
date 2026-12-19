import { opportunities as sourceOpportunities } from "@/data/opportunities.js";
import { organizations as sourceOrganizations } from "@/data/organizations.js";
import { countries as sourceCountries } from "@/data/countries.js";
import { disciplines as sourceDisciplines } from "@/data/disciplines.js";
import { programs as sourcePrograms } from "@/data/programs.js";
import type {
  ChangeEvent,
  Country,
  DateEvent,
  Discipline,
  DocumentItem,
  Localized,
  Opportunity,
  Organization,
  Program,
} from "./types";

type Raw = Record<string, unknown>;

const asRecord = (value: unknown): Raw =>
  typeof value === "object" && value !== null ? (value as Raw) : {};

const str = (value: unknown, fallback = ""): string =>
  value === null || value === undefined ? fallback : String(value);

const array = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

const strings = (value: unknown): string[] =>
  array(value)
    .map((item) => str(item).trim())
    .filter(Boolean);

const numberOrNull = (value: unknown): number | null => {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const boolean = (value: unknown): boolean => value === true;

const text = (value: unknown): Localized => {
  if (typeof value === "string") return { fa: value, en: value };
  const item = asRecord(value);
  const fa = str(item.fa) || str(item.en);
  const en = str(item.en) || str(item.fa);
  return { fa, en };
};

const optionalText = (value: unknown): Localized | undefined =>
  value === null || value === undefined ? undefined : text(value);

const mapDocument = (value: unknown, index: number): DocumentItem => {
  const item = asRecord(value);
  return {
    id: str(item.id, `document-${index + 1}`),
    name: text(item.name),
    type: str(item.type) || undefined,
    mandatory: item.mandatory === undefined ? undefined : boolean(item.mandatory),
    format: str(item.format) || undefined,
    language: str(item.language) || undefined,
    version: str(item.version) || undefined,
    description: item.description == null ? null : text(item.description),
    url: str(item.url) || undefined,
    availabilityStatus: str(item.availabilityStatus) || undefined,
  };
};

const mapDateEvent = (value: unknown, index: number): DateEvent => {
  const item = asRecord(value);
  return {
    id: str(item.id, `event-${index + 1}`),
    type: str(item.type, "event"),
    date: item.date == null ? null : str(item.date).slice(0, 10),
    title: item.title == null ? undefined : text(item.title),
    mandatory: item.mandatory === undefined ? undefined : boolean(item.mandatory),
    isNext: item.isNext === undefined ? undefined : boolean(item.isNext),
    unknown: item.unknown === undefined ? undefined : boolean(item.unknown),
  };
};

const mapChange = (value: unknown, index: number): ChangeEvent => {
  const item = asRecord(value);
  return {
    id: str(item.id, `change-${index + 1}`),
    eventType: str(item.eventType, "change"),
    occurredAt: item.occurredAt == null ? null : str(item.occurredAt).slice(0, 10),
    changedField: str(item.changedField) || undefined,
    oldValue: item.oldValue,
    newValue: item.newValue,
    description: item.description == null ? null : text(item.description),
    evidenceUrl: str(item.evidenceUrl) || undefined,
  };
};

export const organizations: Organization[] = (sourceOrganizations as unknown as Raw[]).map(
  (item) => ({
    ...item,
    id: str(item.id),
    fa: str(item.fa) || str(item.en),
    en: str(item.en) || str(item.fa),
    abbr: str(item.abbr) || undefined,
    country: str(item.country),
    type: str(item.type) || undefined,
    desc: text(item.desc),
    website: str(item.website) || undefined,
    email: str(item.email) || undefined,
    roles: strings(item.roles),
    fields: strings(item.fields),
    city: optionalText(item.city),
  }),
);

export const countries: Country[] = (sourceCountries as unknown as Raw[]).map((item) => ({
  ...item,
  code: str(item.code),
  fa: str(item.fa) || str(item.en),
  en: str(item.en) || str(item.fa),
  region: text(item.region),
  continent: text(item.continent),
  flag: str(item.flag) || undefined,
}));

export const disciplines: Discipline[] = (sourceDisciplines as unknown as Raw[]).map((item) => ({
  ...item,
  id: str(item.id),
  parent: item.parent == null ? null : str(item.parent),
  fa: str(item.fa) || str(item.en),
  en: str(item.en) || str(item.fa),
  icon: str(item.icon) || undefined,
  desc: optionalText(item.desc),
  keywordsFa: strings(item.keywordsFa),
  keywordsEn: strings(item.keywordsEn),
}));

export const programs: Program[] = (sourcePrograms as unknown as Raw[]).map((item) => ({
  ...item,
  id: str(item.id),
  name: text(item.name),
  funderId: str(item.funderId),
  country: str(item.country),
  year: Number(item.year) || 2026,
  round: numberOrNull(item.round) ?? undefined,
  status: str(item.status) || undefined,
  totalProgramBudget: numberOrNull(item.totalProgramBudget),
  currency: item.currency == null ? null : str(item.currency),
  intro: text(item.intro),
  objective: optionalText(item.objective),
  childIds: strings(item.childIds),
  previousRoundIds: strings(item.previousRoundIds),
  deadlineOffset: numberOrNull(item.deadlineOffset),
  timezone: str(item.timezone) || undefined,
}));

const organizationMap = new Map(organizations.map((item) => [item.id, item]));
const countryMap = new Map(countries.map((item) => [item.code, item]));
const disciplineMap = new Map(disciplines.map((item) => [item.id, item]));
const programMap = new Map(programs.map((item) => [item.id, item]));

export const opportunities: Opportunity[] = (sourceOpportunities as unknown as Raw[]).map(
  (item, index) => {
    const id = str(item.id, String(index + 1));
    const sponsorId = str(item.sponsorId);
    const primaryDiscipline = str(item.primaryDiscipline || item.mainDiscipline, "education");
    return {
      ...item,
      id,
      slug: str(item.slug) || `opportunity-${id}`,
      internalId: str(item.internalId, `PN-${1000 + index + 1}`),
      officialId: str(item.officialId, `DEMO-${String(index + 1).padStart(3, "0")}`),
      fa: str(item.fa) || str(item.en),
      en: str(item.en) || str(item.fa),
      summary: text(item.summary),
      problemStatement: optionalText(item.problemStatement),
      mainObjective: optionalText(item.mainObjective),
      expectedOutputs: optionalText(item.expectedOutputs),
      researchQuestions: optionalText(item.researchQuestions),
      recordType: str(item.recordType, "opportunity"),
      opportunityType: str(item.opportunityType, "grant"),
      supportType: str(item.supportType) || undefined,
      country: str(item.country),
      sponsorId,
      publisherId: str(item.publisherId) || undefined,
      hostId: str(item.hostId) || undefined,
      sponsor: organizationMap.get(sponsorId),
      primaryDiscipline,
      discipline: disciplineMap.get(primaryDiscipline),
      secondaryDisciplines: strings(item.secondaryDisciplines),
      subDisciplines: strings(item.subDisciplines),
      keywordsFa: strings(item.keywordsFa),
      keywordsEn: strings(item.keywordsEn),
      acceptanceStatus: str(item.acceptanceStatus, "open"),
      collection: str(item.collection, "open"),
      deadlineDate: item.deadlineDate == null ? null : str(item.deadlineDate).slice(0, 10),
      deadlineTime: item.deadlineTime == null ? null : str(item.deadlineTime),
      timezone: str(item.timezone) || undefined,
      deadlinePrecision: str(item.deadlinePrecision, "day"),
      publicationDate: item.publicationDate == null ? null : str(item.publicationDate).slice(0, 10),
      lastUpdatedAt: item.lastUpdatedAt == null ? null : str(item.lastUpdatedAt).slice(0, 10),
      lastReviewedAt: item.lastReviewedAt == null ? null : str(item.lastReviewedAt).slice(0, 10),
      openingDate: item.openingDate == null ? null : str(item.openingDate).slice(0, 10),
      registrationDeadline:
        item.registrationDeadline == null ? null : str(item.registrationDeadline).slice(0, 10),
      preRegistrationDeadline:
        item.preRegistrationDeadline == null ? null : str(item.preRegistrationDeadline).slice(0, 10),
      fullProposalDeadline:
        item.fullProposalDeadline == null ? null : str(item.fullProposalDeadline).slice(0, 10),
      extensionDate: item.extensionDate == null ? null : str(item.extensionDate).slice(0, 10),
      previousDeadlineDate:
        item.previousDeadlineDate == null ? null : str(item.previousDeadlineDate).slice(0, 10),
      isExtended: boolean(item.isExtended),
      hasAmendment: boolean(item.hasAmendment),
      mandatoryPreRegistration: boolean(item.mandatoryPreRegistration),
      mandatoryPreRegistrationPassed: boolean(item.mandatoryPreRegistrationPassed),
      currency: item.currency == null ? null : str(item.currency),
      fixedAmount: numberOrNull(item.fixedAmount),
      minAmount: numberOrNull(item.minAmount),
      maxAmount: numberOrNull(item.maxAmount),
      totalProgramBudget: numberOrNull(item.totalProgramBudget),
      annualBudget: numberOrNull(item.annualBudget),
      multiYearBudget: numberOrNull(item.multiYearBudget),
      amountBasis: str(item.amountBasis) || undefined,
      fundingStatus: str(item.fundingStatus) || undefined,
      amountStatus: str(item.amountStatus) || undefined,
      projectDurationMonths: numberOrNull(item.projectDurationMonths),
      documents: array(item.documents).map(mapDocument),
      dateEvents: array(item.dateEvents).map(mapDateEvent),
      changes: array(item.changes).map(mapChange),
      applicationSteps: array(item.applicationSteps).map(text),
      evaluationProcess: optionalText(item.evaluationProcess),
      geographyNotes: item.geographyNotes == null ? null : text(item.geographyNotes),
      eligibilityNotes: item.eligibilityNotes == null ? null : text(item.eligibilityNotes),
      acceptedProposalLanguages: strings(item.acceptedProposalLanguages),
      eligibleApplicantTypes: strings(item.eligibleApplicantTypes),
      academicDegrees: strings(item.academicDegrees),
      careerStages: strings(item.careerStages),
      eligibleRoles: strings(item.eligibleRoles),
      partnerRequired: str(item.partnerRequired) || undefined,
      localHostRequired: boolean(item.localHostRequired),
      internationalParticipationAllowed: item.internationalParticipationAllowed === undefined
        ? undefined
        : boolean(item.internationalParticipationAllowed),
      iranParticipation: str(item.iranParticipation) || undefined,
      iranExecution: str(item.iranExecution) || undefined,
      paymentGeographyStatus: str(item.paymentGeographyStatus) || undefined,
      hostCountries: strings(item.hostCountries),
      eligibleProjectCountries: strings(item.eligibleProjectCountries),
      eligibleApplicantCountries: strings(item.eligibleApplicantCountries),
      eligibleResidence: strings(item.eligibleResidence),
      eligibleNationalities: strings(item.eligibleNationalities),
      officialAnnouncementUrl: str(item.officialAnnouncementUrl) || undefined,
      applicationUrl: str(item.applicationUrl) || undefined,
      guidelinesUrl: str(item.guidelinesUrl) || undefined,
      applicationFormUrl: str(item.applicationFormUrl) || undefined,
      contactEmail: str(item.contactEmail) || undefined,
      sourcePattern: str(item.sourcePattern) || undefined,
      sourceAccess: str(item.sourceAccess) || undefined,
      linkBroken: boolean(item.linkBroken),
      dataValidity: str(item.dataValidity) || undefined,
      researchType: str(item.researchType) || undefined,
      trl: numberOrNull(item.trl),
      daysLeft: numberOrNull(item.daysLeft),
      isActionable: item.isActionable === undefined ? undefined : boolean(item.isActionable),
      actionabilityReason: str(item.actionabilityReason) || undefined,
      canonicalId: item.canonicalId == null ? null : str(item.canonicalId),
      programId: str(item.programId) || undefined,
      parentId: item.parentId == null ? null : str(item.parentId),
      childIds: strings(item.childIds),
      previousRoundIds: strings(item.previousRoundIds),
      nextRoundIds: strings(item.nextRoundIds),
    } as Opportunity;
  },
);

export const opportunityById = new Map(opportunities.map((item) => [item.id, item]));
export const organizationById = organizationMap;
export const countryByCode = countryMap;
export const disciplineById = disciplineMap;
export const programById = programMap;

export function getOpportunity(id: string): Opportunity | undefined {
  return opportunityById.get(String(id));
}

export function getOrganization(id: string): Organization | undefined {
  return organizationMap.get(String(id));
}

export function getCountry(code: string): Country | undefined {
  return countryMap.get(String(code).toLowerCase());
}

export function getDiscipline(slug: string): Discipline | undefined {
  return disciplineMap.get(String(slug));
}

export function getProgram(id: string): Program | undefined {
  return programMap.get(String(id));
}

export function label(value: Localized | undefined, locale: "fa" | "en"): string {
  if (!value) return "";
  return value[locale] || value.fa || value.en;
}

export function opportunityPath(item: Opportunity, locale: "fa" | "en"): string {
  const section = item.recordType === "need" ? "need" : "opportunities";
  return `/${locale}/${section}/${item.id}/${item.slug}`;
}

export function organizationPath(item: Organization, locale: "fa" | "en"): string {
  return `/${locale}/organization/${item.id}/${item.en.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
}

export function relatedOpportunities(item: Opportunity, limit = 3): Opportunity[] {
  return opportunities
    .filter((candidate) => candidate.id !== item.id && !candidate.canonicalId)
    .filter(
      (candidate) =>
        candidate.primaryDiscipline === item.primaryDiscipline ||
        candidate.country === item.country ||
        candidate.opportunityType === item.opportunityType,
    )
    .slice(0, limit);
}

export const datasetStats = {
  totalRecords: opportunities.length,
  opportunities: opportunities.filter((item) => item.recordType === "opportunity").length,
  needs: opportunities.filter((item) => item.recordType === "need").length,
  archive: opportunities.filter((item) => item.recordType === "archive").length,
  iranFocused: opportunities.filter((item) => item.country === "ir").length,
  internationalFocused: opportunities.filter((item) => item.country !== "ir").length,
  countries: new Set(opportunities.map((item) => item.country)).size,
  organizations: organizations.length,
  sourcePatterns: Array.from(new Set(opportunities.map((item) => str(item.sourcePattern)))).filter(Boolean),
};

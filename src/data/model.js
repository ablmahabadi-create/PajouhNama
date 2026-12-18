// Opportunity model normalisation and derivations.
import { shift, todayISO, daysUntil } from "../core/date.js";
import { slugify } from "../core/normalize.js";
import { organizationById } from "./organizations.js";
import { countryByCode } from "./countries.js";
import { disciplineById } from "./disciplines.js";

export function collectionOf(r) {
  if (r.recordType === "archive" || r.isArchived) return "archive";
  if (r.recordType === "need") return "needs";
  if (["closed"].includes(r.acceptanceStatus)) return "closed";
  if (r.acceptanceStatus === "rolling") return "rolling";
  if (r.acceptanceStatus === "upcoming") return "upcoming";
  return "open";
}

export function deriveAcceptance(r) {
  if (r.isArchived || r.recordType === "archive") return "closed";
  if (r.cancelled) return "cancelled";
  if (r.suspended) return "suspended";
  if (r.rollingAcceptance) return "rolling";
  if (r.openingDays != null && r.openingDays > 0) return "upcoming";
  if (r.deadlineDays != null && r.deadlineDays < 0) return "closed";
  if (r.forceStatus && ["closed", "cancelled", "suspended", "upcoming", "rolling", "open"].includes(r.forceStatus)) return r.forceStatus;
  return "open";
}

// Converts raw fixture fields (day offsets from test clock) into a full Opportunity record.
export function makeRecord(raw, id) {
  const r = {
    // ---- defaults (identity) ----
    id: String(id),
    recordType: "opportunity",
    opportunityType: "grant",
    opportunitySubtypes: [],
    supportType: "grant",
    country: "ir",
    sponsorId: "",
    publisherId: "",
    hostId: "",
    programId: "",
    parentId: null,
    childIds: [],
    previousRoundIds: [],
    nextRoundIds: [],
    relatedOpportunityIds: [],
    canonicalId: null,
    callCode: "",
    topicCode: "",
    officialId: "",
    round: null,
    year: 2026,
    // ---- localized content ----
    originalLanguage: "en",
    translationType: "human_reviewed",
    languageAvailability: "bilingual",
    keywordsFa: [],
    keywordsEn: [],
    secondaryDisciplines: [],
    subDisciplines: [],
    researchType: "applied",
    trl: null,
    // ---- geography ----
    hostCountries: [],
    eligibleApplicantCountries: [],
    eligibleProjectCountries: [],
    eligibleResidence: [],
    eligibleNationalities: [],
    nationalityPolicy: "free", // free | restricted | unknown
    residencePolicy: "free",
    projectCountryPolicy: "free",
    excludedCountries: [],
    localHostRequired: false,
    physicalPresenceRequired: null,
    remoteParticipationAllowed: null,
    internationalParticipationAllowed: true,
    iranParticipation: "allowed", // allowed | not_allowed | via_partner | scientific_only | unknown
    iranExecution: "unknown", // allowed | not_allowed | unknown
    paymentGeographyStatus: "unknown",
    geographyUnknown: false,
    geographyNotes: null,
    // ---- eligibility ----
    eligibleApplicantTypes: ["individual", "student", "independent_researcher", "faculty", "university", "research_institute", "research_group"],
    academicDegrees: [],
    careerStages: [],
    requiredExperience: null,
    requiredExpertise: null,
    eligibleRoles: ["pi", "research_collaborator"],
    partnerRequired: "no", // no | yes | unknown
    partnerTypes: [],
    internationalPartnerRequired: false,
    consortiumRequired: false,
    minimumPartners: null,
    maximumPartners: null,
    minimumTeamSize: null,
    maximumTeamSize: null,
    industryCollaborationRequired: false,
    individualApplicationAllowed: true,
    institutionalApplicationRequired: false,
    eligibilityNotes: null,
    eligibilityExceptions: null,
    unknownEligibilityItems: [],
    // ---- financial ----
    fundingStatus: "stated",
    amountStatus: "stated",
    currency: "EUR",
    fixedAmount: null,
    minAmount: null,
    maxAmount: null,
    totalProgramBudget: null,
    annualBudget: null,
    multiYearBudget: null,
    amountBasis: "per-project",
    fundingDuration: null,
    numberOfAwards: null,
    coFundingRequired: false,
    coFundingPercentage: null,
    indirectCostsAllowed: false,
    indirectCostRate: null,
    eligibleCosts: [],
    ineligibleCosts: [],
    paymentMethod: null,
    disbursementSchedule: null,
    nonCashSupport: null,
    financialNotes: null,
    // ---- dates ----
    publicationDays: -10,
    firstSeenDays: -10,
    lastUpdatedDays: -4,
    lastReviewedDays: -2,
    openingDays: null,
    reopeningDays: null,
    registrationDays: null,
    preRegistrationDays: null,
    eoiDays: null,
    shortProposalDays: null,
    fullProposalDays: null,
    deadlineDays: null,
    deadlineTime: null,
    timezone: "",
    deadlinePrecision: "day",
    extensionDays: null,
    previousDeadlineDays: null,
    evaluationDays: null,
    interviewDays: null,
    resultDays: null,
    projectStartDays: null,
    projectEndDays: null,
    projectDurationMonths: null,
    rollingAcceptance: false,
    mandatoryPreRegistration: false,
    isExtended: false,
    hasAmendment: false,
    cancelled: false,
    suspended: false,
    isArchived: false,
    closureReason: null,
    // ---- documents / sources ----
    documents: [],
    acceptedProposalLanguages: ["en"],
    officialAnnouncementUrl: "https://example.org/pajouhnama/calls/",
    officialProgramUrl: "",
    applicationUrl: "https://example.org/pajouhnama/apply/",
    guidelinesUrl: "",
    applicationFormUrl: "",
    faqUrl: "",
    submissionPlatform: { fa: "پرtal فرضی ثبت درخواست", en: "Fictional application portal" },
    applicationSteps: null,
    evaluationProcess: null,
    contactEmail: "calls@example.org",
    sourceId: "src-local-submission",
    supportingSourceIds: [],
    sourcePattern: "funder-program-page",
    sourceAccess: "available", // available | unavailable | unknown
    linkBroken: false,
    dataValidity: "verified",
    reviewNotes: null,
    conflictingValues: [],
    unverifiedFields: [],
    changes: [],
    amendmentNote: null,
    mainDiscipline: "education",
    ...raw,
  };

  r.id = String(id);
  r.slug = raw.slug || slugify(r.en || r.fa || "opportunity");
  r.internalId = raw.internalId || "PN-" + (1000 + Number(id));
  r.officialId = raw.officialId || (r.sponsorId ? r.sponsorId.toUpperCase().slice(0, 12) + "-" + r.year + "-" + String(id).padStart(3, "0") : "DEMO-" + String(id).padStart(3, "0"));
  if (!r.officialId) r.officialId = "DEMO-" + String(id).padStart(3, "0");

  // derived dates
  const dateFor = (days) => (days == null ? null : shift(days));
  r.publicationDate = dateFor(r.publicationDays);
  r.firstSeenAt = dateFor(r.firstSeenDays);
  r.lastUpdatedAt = dateFor(r.lastUpdatedDays);
  r.lastReviewedAt = dateFor(r.lastReviewedDays);
  r.openingDate = dateFor(r.openingDays);
  r.registrationDeadline = dateFor(r.registrationDays);
  r.preRegistrationDeadline = dateFor(r.preRegistrationDays);
  r.eoiDeadline = dateFor(r.eoiDays);
  r.shortProposalDeadline = dateFor(r.shortProposalDays);
  r.fullProposalDeadline = dateFor(r.fullProposalDays);
  r.deadlineDate = dateFor(r.deadlineDays);
  r.extensionDate = dateFor(r.extensionDays);
  r.previousDeadlineDate = dateFor(r.previousDeadlineDays);
  r.evaluationDate = dateFor(r.evaluationDays);
  r.interviewDate = dateFor(r.interviewDays);
  r.resultDate = dateFor(r.resultDays);
  r.projectStartDate = dateFor(r.projectStartDays);
  r.projectEndDate = dateFor(r.projectEndDays);
  r.nextRequiredDeadline = r.preRegistrationDeadline && !r.mandatoryPreRegistrationPassed ? r.preRegistrationDeadline : r.deadlineDate;
  r.acceptanceStatus = deriveAcceptance(r);
  r.collection = collectionOf(r);
  r.isRolling = r.acceptanceStatus === "rolling";
  r.isCancelled = r.acceptanceStatus === "cancelled";
  r.isSuspended = r.acceptanceStatus === "suspended";
  r.isArchived = r.recordType === "archive";
  if (r.mandatoryPreRegistration && r.preRegistrationDays != null && r.preRegistrationDays < 0 && r.acceptanceStatus === "open") {
    r.mandatoryPreRegistrationPassed = true;
  } else r.mandatoryPreRegistrationPassed = false;
  if (!r.timezone && r.country && countryByCode[r.country]) r.timezone = r.timezone || "";
  r.daysLeft = r.deadlineDate ? daysUntil(r.deadlineDate) : null;
  r.isActionable = r.acceptanceStatus === "open" || r.acceptanceStatus === "rolling" || r.acceptanceStatus === "upcoming";
  if (r.acceptanceStatus === "cancelled") r.actionabilityReason = "cancelled";
  else if (r.acceptanceStatus === "suspended") r.actionabilityReason = "suspended";
  else if (r.acceptanceStatus === "closed") r.actionabilityReason = r.isArchived ? "archived" : "closed";
  else if (r.recordType === "need") r.actionabilityReason = "need";
  else r.actionabilityReason = "open";

  // Funding status derivation
  const hasAmount = r.fixedAmount != null || r.minAmount != null || r.maxAmount != null;
  if (r.amountStatus === "not-applicable") r.fundingStatus = "not_applicable";
  else if (!hasAmount) r.fundingStatus = "unknown";
  else r.fundingStatus = "stated";

  // Sponsor / publisher / host fallback
  r.sponsorId = r.sponsorId || r.hostId || "";
  r.publisherId = r.publisherId || r.sponsorId;
  r.hostId = r.hostId || r.sponsorId;
  r.sponsor = organizationById[r.sponsorId] || null;

  // ---- derived events / history ----
  const events = [];
  const ev = (type, days, extra = {}) => {
    if (days == null) return;
    events.push({ id: `${r.id}-${type}`, type, date: dateFor(days), dateOffset: days, ...extra });
  };
  ev("publication", r.publicationDays);
  ev("opening", r.openingDays);
  ev("registration_deadline", r.registrationDays, { mandatory: true });
  ev("preregistration_deadline", r.preRegistrationDays, { mandatory: r.mandatoryPreRegistration });
  ev("eoi_deadline", r.eoiDays);
  ev("short_proposal_deadline", r.shortProposalDays);
  ev("full_proposal_deadline", r.fullProposalDays);
  ev("documents_deadline", r.deadlineDays, { mandatory: true, isNext: true });
  ev("extension_date", r.extensionDays);
  ev("evaluation_date", r.evaluationDays);
  ev("interview_date", r.interviewDays);
  ev("result_date", r.resultDays);
  ev("project_start", r.projectStartDays);
  ev("project_end", r.projectEndDays);
  if (!r.deadlineDate && r.deadlinePrecision === "unknown" && !r.rollingAcceptance && !events.some((e) => e.type === "documents_deadline")) {
    events.push({ id: `${r.id}-deadline-unknown`, type: "documents_deadline", date: null, dateOffset: null, mandatory: true, isNext: true, unknown: true });
  }
  r.dateEvents = events;
  // Changes may provide occurredAtDays; convert them to concrete dates.
  r.changes = (r.changes || []).map((c) => ({
    ...c,
    occurredAt: c.occurredAt || (c.occurredAtDays != null ? dateFor(c.occurredAtDays) : dateFor(r.publicationDays)),
  }));
  if (!r.changes.length) {
    const changes = [];
    changes.push({ id: `${r.id}-ch-pub`, eventType: "published", occurredAt: r.publicationDate, description: null, evidenceUrl: r.officialAnnouncementUrl });
    if (r.isExtended && r.previousDeadlineDays != null) {
      changes.push({
        id: `${r.id}-ch-ext`,
        eventType: "extension",
        changedField: "deadline",
        oldValue: r.previousDeadlineDate,
        newValue: r.deadlineDate,
        occurredAt: r.extensionDate || r.lastUpdatedAt,
        description: null,
      });
    }
    if (r.hasAmendment) {
      changes.push({
        id: `${r.id}-ch-amend`,
        eventType: "eligibility_change",
        changedField: "eligibility",
        oldValue: null,
        newValue: null,
        occurredAt: r.lastUpdatedAt,
        description: r.amendmentNote || null,
      });
    }
    if (r.cancelled || r.suspended) {
      changes.push({ id: `${r.id}-ch-status`, eventType: r.cancelled ? "cancellation" : "suspension", occurredAt: r.lastUpdatedAt, description: r.closureReason || null });
    }
    changes.push({ id: `${r.id}-ch-review`, eventType: "review", occurredAt: r.lastReviewedAt });
    r.changes = changes;
  }

  // URLs: fictional demos never point at real calls; official link is example.org
  r.source = null;
  r.primaryDiscipline = r.mainDiscipline || r.primaryDiscipline || "education";
  r.disciplineObj = disciplineById[r.primaryDiscipline] || null;
  return r;
}

export function secondaryDisciplineList(r) {
  return (r.secondaryDisciplines || []).map((d) => disciplineById[d]).filter(Boolean);
}

export function isIranRelated(r) {
  return (
    r.country === "ir" ||
    (r.hostCountries || []).includes("ir") ||
    r.iranParticipation === "allowed" ||
    r.iranExecution === "allowed" ||
    (r.eligibleApplicantCountries || []).includes("ir") ||
    (r.eligibleProjectCountries || []).includes("ir")
  );
}

export function todayOffset() {
  return todayISO();
}

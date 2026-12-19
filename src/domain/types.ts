export type Locale = "fa" | "en";

export interface Localized {
  fa: string;
  en: string;
}

export interface DocumentItem {
  id: string;
  name: Localized;
  type?: string;
  mandatory?: boolean;
  format?: string;
  language?: string;
  version?: string;
  description?: Localized | null;
  url?: string;
  availabilityStatus?: string;
}

export interface DateEvent {
  id: string;
  type: string;
  date: string | null;
  title?: Localized;
  mandatory?: boolean;
  isNext?: boolean;
  unknown?: boolean;
}

export interface ChangeEvent {
  id: string;
  eventType: string;
  occurredAt?: string | null;
  changedField?: string;
  oldValue?: unknown;
  newValue?: unknown;
  description?: Localized | string | null;
  evidenceUrl?: string;
}

export interface Organization {
  id: string;
  fa: string;
  en: string;
  abbr?: string;
  country: string;
  type?: string;
  desc: Localized;
  website?: string;
  email?: string;
  roles?: string[];
  fields?: string[];
  city?: Localized;
  [key: string]: unknown;
}

export interface Country {
  code: string;
  fa: string;
  en: string;
  region: Localized;
  continent: Localized;
  flag?: string;
  [key: string]: unknown;
}

export interface Discipline {
  id: string;
  parent?: string | null;
  fa: string;
  en: string;
  icon?: string;
  desc?: Localized;
  keywordsFa?: string[];
  keywordsEn?: string[];
  [key: string]: unknown;
}

export interface Program {
  id: string;
  name: Localized;
  funderId: string;
  country: string;
  year: number;
  round?: number;
  status?: string;
  totalProgramBudget?: number | null;
  currency?: string | null;
  intro: Localized;
  objective?: Localized;
  childIds?: string[];
  previousRoundIds?: string[];
  deadlineOffset?: number | null;
  timezone?: string;
  [key: string]: unknown;
}

export interface Opportunity {
  id: string;
  slug: string;
  internalId: string;
  officialId: string;
  fa: string;
  en: string;
  summary: Localized;
  problemStatement?: Localized;
  mainObjective?: Localized;
  expectedOutputs?: Localized;
  researchQuestions?: Localized;
  recordType: string;
  opportunityType: string;
  supportType?: string;
  country: string;
  sponsorId: string;
  publisherId?: string;
  hostId?: string;
  sponsor?: Organization;
  primaryDiscipline: string;
  discipline?: Discipline;
  secondaryDisciplines?: string[];
  subDisciplines?: string[];
  keywordsFa?: string[];
  keywordsEn?: string[];
  acceptanceStatus: string;
  collection: string;
  deadlineDate?: string | null;
  deadlineTime?: string | null;
  timezone?: string;
  deadlinePrecision?: string;
  publicationDate?: string | null;
  lastUpdatedAt?: string | null;
  lastReviewedAt?: string | null;
  openingDate?: string | null;
  registrationDeadline?: string | null;
  preRegistrationDeadline?: string | null;
  fullProposalDeadline?: string | null;
  extensionDate?: string | null;
  previousDeadlineDate?: string | null;
  isExtended?: boolean;
  hasAmendment?: boolean;
  mandatoryPreRegistration?: boolean;
  mandatoryPreRegistrationPassed?: boolean;
  currency?: string | null;
  fixedAmount?: number | null;
  minAmount?: number | null;
  maxAmount?: number | null;
  totalProgramBudget?: number | null;
  annualBudget?: number | null;
  multiYearBudget?: number | null;
  amountBasis?: string;
  fundingStatus?: string;
  amountStatus?: string;
  projectDurationMonths?: number | null;
  documents?: DocumentItem[];
  dateEvents?: DateEvent[];
  changes?: ChangeEvent[];
  applicationSteps?: Localized[];
  evaluationProcess?: Localized;
  geographyNotes?: Localized | null;
  eligibilityNotes?: Localized | null;
  acceptedProposalLanguages?: string[];
  eligibleApplicantTypes?: string[];
  academicDegrees?: string[];
  careerStages?: string[];
  eligibleRoles?: string[];
  partnerRequired?: string;
  localHostRequired?: boolean;
  internationalParticipationAllowed?: boolean;
  iranParticipation?: string;
  iranExecution?: string;
  paymentGeographyStatus?: string;
  hostCountries?: string[];
  eligibleProjectCountries?: string[];
  eligibleApplicantCountries?: string[];
  eligibleResidence?: string[];
  eligibleNationalities?: string[];
  officialAnnouncementUrl?: string;
  applicationUrl?: string;
  guidelinesUrl?: string;
  applicationFormUrl?: string;
  contactEmail?: string;
  sourcePattern?: string;
  sourceAccess?: string;
  linkBroken?: boolean;
  dataValidity?: string;
  researchType?: string;
  trl?: number | null;
  daysLeft?: number | null;
  isActionable?: boolean;
  actionabilityReason?: string;
  canonicalId?: string | null;
  programId?: string;
  parentId?: string | null;
  childIds?: string[];
  previousRoundIds?: string[];
  nextRoundIds?: string[];
  [key: string]: unknown;
}

export interface PlannerTask {
  id: string;
  opportunityId: string;
  title: string;
  description: string;
  priority: "low" | "normal" | "high" | "urgent";
  status: "todo" | "in_progress" | "done";
  dueDate: string;
  reminderDate: string;
  createdAt: string;
  updatedAt: string;
  completedAt: string;
  notes: string;
}

export interface WorkspaceProfile {
  displayName: string;
  email: string;
  researchAreas: string[];
  mainDisciplineId: string;
  preferredCountries: string[];
  languages: string[];
}

export interface WorkspaceFolder {
  id: string;
  name: string;
  description: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceNote {
  id: string;
  opportunityId: string;
  text: string;
  createdAt: string;
  updatedAt: string;
}

export interface SavedSearch {
  id: string;
  name: string;
  q: string;
  filters: Omit<SearchFilters, "page" | "pageSize">;
  createdAt: string;
  updatedAt: string;
  lastResultCount: number | null;
}

export interface AppNotification {
  id: string;
  type: string;
  title: string;
  body: string;
  opportunityId: string;
  createdAt: string;
  read: boolean;
  important: boolean;
}

export interface HistoryEntry {
  opportunityId: string;
  viewedAt: string;
}

export interface WorkspaceState {
  saved: string[];
  compare: string[];
  tasks: PlannerTask[];
  profile: WorkspaceProfile;
  theme: "light" | "dark" | "system";
  folders: WorkspaceFolder[];
  folderMembership: Record<string, string[]>;
  notes: WorkspaceNote[];
  savedSearches: SavedSearch[];
  watchlist: string[];
  notifications: AppNotification[];
  history: HistoryEntry[];
  /** Per-opportunity document checklist: { [opportunityId]: { [documentId]: true } } */
  documentChecklist: Record<string, Record<string, boolean>>;
}

export interface SearchFilters {
  q: string;
  collection: string;
  countries: string[];
  disciplines: string[];
  types: string[];
  sort: string;
  dueFrom: string;
  dueTo: string;
  expand: boolean;
  page: number;
  pageSize: number;
}

export interface SearchResult {
  items: Opportunity[];
  total: number;
  page: number;
  totalPages: number;
  pageSize: number;
}

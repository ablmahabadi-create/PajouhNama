// Data services. All return Promises with a stable contract so real APIs can
// replace them later. No network access is performed.
import { opportunities, opportunityById } from "../data/opportunities.js";
import { programs, programById } from "../data/programs.js";
import { organizations, organizationById } from "../data/organizations.js";
import { countries, countryByCode, regionForCountry } from "../data/countries.js";
import { disciplines, topDisciplines, childrenOf, disciplineById } from "../data/disciplines.js";
import { sources, sourceById } from "../data/sources.js";
import { datasetStats } from "../data/opportunities.js";
import { todayISO } from "../core/date.js";

export const mockConfig = { delay: 0, failNext: false };
export function configureMock(opts = {}) {
  Object.assign(mockConfig, opts);
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function respond(fn) {
  if (mockConfig.delay > 0) await wait(mockConfig.delay);
  if (mockConfig.failNext) {
    mockConfig.failNext = false;
    throw new Error("mock-service-error");
  }
  return fn();
}

const visibleRecords = () => opportunities;

export const opportunityService = {
  async getAll() {
    return respond(() => visibleRecords().map((r) => ({ ...r })));
  },
  async getById(id) {
    return respond(() => {
      const r = opportunityById[String(id)];
      return r || null;
    });
  },
  async findBySlug(identifier) {
    return respond(() => {
      const s = String(identifier || "");
      return (
        opportunityById[s] ||
        visibleRecords().find((r) => r.slug === s || r.officialId.toLowerCase() === s.toLowerCase() || r.internalId.toLowerCase() === s.toLowerCase()) ||
        null
      );
    });
  },
  async getRelated(id) {
    return respond(() => {
      const r = opportunityById[String(id)];
      if (!r) return { similar: [], sameSponsor: [], sameProgram: [], previousRounds: [], siblingTopics: [], sameDiscipline: [], sameCountry: [], deadlineSoon: [] };
      const pool = visibleRecords().filter((x) => x.id !== r.id && !x.canonicalId);
      const sameDisc = (x) =>
        x.primaryDiscipline === r.primaryDiscipline ||
        (x.secondaryDisciplines || []).includes(r.primaryDiscipline) ||
        (r.secondaryDisciplines || []).includes(x.primaryDiscipline);
      return {
        similar: pool.filter((x) => sameDisc(x) && (x.country === r.country || x.opportunityType === r.opportunityType)).slice(0, 4),
        sameSponsor: pool.filter((x) => x.sponsorId === r.sponsorId && x.id !== r.id).slice(0, 4),
        sameProgram: r.programId ? pool.filter((x) => x.programId === r.programId && x.id !== r.id).slice(0, 4) : [],
        previousRounds: (r.program?.previousRoundIds || []).map((x) => opportunityById[String(x)]).filter(Boolean),
        siblingTopics: (r.parentProgram?.childIds || []).filter((x) => String(x) !== r.id).map((x) => opportunityById[String(x)]).filter(Boolean),
        sameDiscipline: pool.filter((x) => x.primaryDiscipline === r.primaryDiscipline && x.recordType === "opportunity").slice(0, 4),
        sameCountry: pool.filter((x) => x.country === r.country && x.recordType === "opportunity").slice(0, 4),
        deadlineSoon: pool.filter((x) => x.acceptanceStatus === "open" && x.daysLeft != null && x.daysLeft >= 0 && x.daysLeft <= 30).sort((a, b) => a.daysLeft - b.daysLeft).slice(0, 4),
      };
    });
  },
  async getProgram(id) {
    return respond(() => {
      const p = programById[String(id)] || programs.find((x) => x.id === id);
      return p || null;
    });
  },
  async getPrograms() {
    return respond(() => programs.map((p) => ({ ...p })));
  },
};

export const organizationService = {
  async list() {
    return respond(() => organizations.map((o) => ({ ...o })));
  },
  async getById(id) {
    return respond(() => organizationById[id] || null);
  },
  async stats(id) {
    return respond(() => organizationStats(id));
  },
};

export function organizationStats(id) {
  const all = visibleRecords().filter((r) => !r.canonicalId);
  const mine = all.filter((r) => r.sponsorId === id || r.hostId === id || r.publisherId === id);
  return {
    organization: organizationById[id] || null,
    active: mine.filter((r) => r.collection === "open" || r.collection === "rolling"),
    upcoming: mine.filter((r) => r.collection === "upcoming"),
    closed: mine.filter((r) => r.collection === "closed"),
    needs: mine.filter((r) => r.recordType === "need"),
    archive: mine.filter((r) => r.recordType === "archive"),
    all: mine,
    programs: programs.filter((p) => p.funderId === id),
  };
}

export const countryService = {
  async list() {
    return respond(() => countries.map((c) => ({ ...c })));
  },
  async get(code) {
    return respond(() => countryStats(code));
  },
};

export function countryStats(code) {
  const country = countryByCode[code] || null;
  const all = visibleRecords().filter((r) => !r.canonicalId);
  const sponsored = all.filter((r) => r.country === code && r.recordType !== "need" && r.recordType !== "archive");
  const hosted = all.filter((r) => (r.hostCountries || []).includes(code));
  const executable = all.filter((r) => (r.eligibleProjectCountries || []).includes(code));
  const actionableFrom = all.filter(
    (r) =>
      (r.eligibleApplicantCountries || []).includes(code) ||
      (r.eligibleResidence || []).includes(code) ||
      (r.eligibleNationalities || []).includes(code) ||
      (r.nationalityPolicy === "free" && r.residencePolicy === "free" && !r.geographyUnknown && r.eligibleApplicantCountries.length === 0),
  );
  const orgs = organizations.filter((o) => o.country === code);
  const needs = all.filter((r) => r.recordType === "need" && (r.country === code || (r.hostCountries || []).includes(code)));
  const discIds = [...new Set(sponsored.concat(hosted).map((r) => r.primaryDiscipline))].filter(Boolean);
  return {
    country,
    sponsored,
    hosted,
    executable,
    actionableFrom,
    orgs,
    needs,
    disciplines: discIds.map((d) => disciplineById[d]).filter(Boolean),
    sources: sources.filter((s) => s.country === code),
  };
}

export const disciplineService = {
  async list() {
    return respond(() => disciplines.map((d) => ({ ...d })));
  },
  async get(id) {
    return respond(() => disciplineStats(id));
  },
};

export function disciplineStats(id) {
  const d = disciplineById[id] || null;
  const children = childrenOf(id);
  const ids = new Set([id, ...children.map((c) => c.id)]);
  const all = visibleRecords().filter((r) => !r.canonicalId);
  const matches = (r) => ids.has(r.primaryDiscipline) || (r.secondaryDisciplines || []).some((x) => ids.has(x)) || (r.subDisciplines || []).some((x) => ids.has(x));
  const mine = all.filter(matches);
  return {
    discipline: d,
    children,
    opportunities: mine.filter((r) => r.recordType === "opportunity" && (r.collection === "open" || r.collection === "upcoming" || r.collection === "rolling")),
    needs: mine.filter((r) => r.recordType === "need"),
    archive: mine.filter((r) => r.recordType === "archive"),
    closed: mine.filter((r) => r.collection === "closed"),
    sponsors: [...new Set(mine.map((r) => r.sponsorId))].map((x) => organizationById[x]).filter(Boolean),
    countries: [...new Set(mine.map((r) => r.country))].map((c) => countryByCode[c]).filter(Boolean),
    related: (d?.parent ? childrenOf(d.parent) : childrenOf(id)).filter((x) => x.id !== id).slice(0, 5),
  };
}

export const sourceService = {
  async list() {
    return respond(() => sources.map((s) => ({ ...s })));
  },
  async get(id) {
    return respond(() => sourceById[id] || null);
  },
};

export function computeStats() {
  const all = visibleRecords().filter((r) => !r.canonicalId);
  const open = all.filter((r) => r.collection === "open" || r.collection === "rolling" || r.collection === "upcoming");
  return {
    total: all.length,
    opportunities: all.filter((r) => r.recordType === "opportunity").length,
    open: open.length,
    needs: all.filter((r) => r.recordType === "need").length,
    archive: all.filter((r) => r.recordType === "archive").length,
    countries: new Set(all.map((r) => r.country)).size,
    organizations: organizations.length,
    computedAt: todayISO(),
    demo: true,
    dataset: datasetStats,
  };
}

export const statsService = {
  async get() {
    return respond(() => computeStats());
  },
};

export { opportunities as allRecords, opportunityById, programs, programById, programById as programMap, regionForCountry, datasetStats, topDisciplines };

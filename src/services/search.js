// Local bilingual search engine (frontend only, no backend/AI claims).
// Ranking: exact ID > exact title > title/keyword > content > lexicon expansion > near topics.
import { opportunities } from "../data/opportunities.js";
import { concepts } from "../data/lexicon.js";
import { OPPORTUNITY_TYPES, APPLICANT_TYPES, SUPPORT_TYPES } from "../data/catalogs.js";
import { organizationById } from "../data/organizations.js";
import { countryByCode, countries } from "../data/countries.js";
import { disciplineById, disciplines } from "../data/disciplines.js";
import { programs } from "../data/programs.js";
import { normalizeFa, normalizeEn, tokenize } from "../core/normalize.js";
import { daysUntil } from "../core/date.js";
import { comparableAmount } from "../core/money.js";
import { passesFilters } from "./filters.js";

const FA_RANGE = /[\u0600-\u06FF]/;

// Normalise text into space-separated tokens (word boundaries preserved).
export function spaceNorm(input) {
  const s = String(input || "")
    .replace(/[\u200c\u200d]/g, "")
    .toLowerCase();
  const isFa = FA_RANGE.test(s);
  const chunks = s.replace(/[^\p{L}\p{N}]+/gu, " ").trim().split(/\s+/).filter(Boolean);
  // For Latin words, remove punctuation-like differences; for Persian, unify letters.
  const words = chunks.map((w) => (isFa || /[\u0600-\u06FF]/.test(w) ? normalizeFa(w) : normalizeEn(w)));
  return words.filter(Boolean).join(" ");
}

export function compactNorm(input) {
  return spaceNorm(input).replace(/\s+/g, "");
}

// Does haystack (spaceNorm) contain term (spaceNorm) on word boundaries?
export function hasTerm(hay, term) {
  if (!hay || !term) return false;
  const padded = " " + hay + " ";
  if (padded.includes(" " + term + " ")) return true;
  if (term.includes(" ")) return false;
  // Persian word forms: allow prefix match for longer query words (e.g. "یادگیری").
  if (FA_RANGE.test(term) && term.length >= 4) {
    return hay.split(" ").some((w) => w.startsWith(term));
  }
  // English simple plural/stem tolerance
  if (term.length >= 4 && term.endsWith("s")) {
    return padded.includes(" " + term.slice(0, -1) + " ");
  }
  if (term.length >= 4 && !term.endsWith("s")) {
    return padded.includes(" " + term + "s ");
  }
  return false;
}

// ---- lexicon lookup -------------------------------------------------------
const conceptTerms = new Map();
for (const c of concepts) {
  c._terms = [...c.fa, ...c.en].map(spaceNorm).filter(Boolean);
  c._compact = c._terms.map((t) => t.replace(/\s+/g, ""));
  c._near = [];
  for (const t of c._compact) conceptTerms.set(t, c);
}
for (const c of concepts) {
  c._near = (c.related || []).map((id) => concepts.find((x) => x.id === id)).filter(Boolean);
}

export function lexiconConceptsFor(query) {
  const qc = compactNorm(query);
  if (!qc) return [];
  // 1) exact phrase matches take priority ("religious education" must not pull "education")
  const exact = concepts.filter((c) => c._compact.some((t) => t === qc));
  if (exact.length) return exact;
  // 2) a concept phrase contained in a longer query (e.g. "گرنت انرژی خورشیدی")
  const sub = concepts.filter((c) => c._compact.some((t) => t.length >= 4 && qc.includes(t)));
  if (sub.length) return sub;
  // 3) token-level fallback (single words like "energy")
  const hits = [];
  for (const tok of tokenize(query)) {
    for (const c of concepts) {
      if (c._compact.some((t) => t === tok)) hits.push(c);
    }
  }
  return [...new Set(hits)];
}

export function nearConceptsFor(query) {
  const direct = lexiconConceptsFor(query);
  const near = [];
  for (const c of direct) for (const n of c._near) if (!direct.includes(n) && !near.includes(n)) near.push(n);
  return near;
}

function expansionTerms(conceptList) {
  const set = new Set();
  for (const c of conceptList) for (const t of c._terms) set.add(t);
  return [...set];
}

// ---- search index ---------------------------------------------------------
function buildIndex(r) {
  const orgs = [r.sponsorId, r.hostId, r.publisherId]
    .filter(Boolean)
    .map((id) => organizationById[id])
    .filter(Boolean);
  const discIds = new Set([r.primaryDiscipline, ...(r.secondaryDisciplines || []), ...(r.subDisciplines || [])]);
  let discText = "";
  for (const id of discIds) {
    const d = disciplineById[id];
    if (!d) continue;
    discText += ` ${d.fa} ${d.en} ${(d.keywordsFa || []).join(" ")} ${(d.keywordsEn || []).join(" ")}`;
    if (d.parent && disciplineById[d.parent]) discText += ` ${disciplineById[d.parent].fa} ${disciplineById[d.parent].en}`;
  }
  const countryText = [r.country, ...(r.hostCountries || []), ...(r.eligibleProjectCountries || []), ...(r.eligibleApplicantCountries || []), ...(r.eligibleResidence || []), ...(r.eligibleNationalities || [])]
    .filter(Boolean)
    .map((c) => `${countryByCode[c]?.fa || ""} ${countryByCode[c]?.en || ""}`)
    .join(" ");
  const prog = programs.find((p) => p.id === r.programId || p.id === r.parentId);
  const typeLabel = OPPORTUNITY_TYPES[r.opportunityType];
  const supportLabel = SUPPORT_TYPES[r.supportType];
  const raw = [
    r.fa, r.en,
    r.summary?.fa, r.summary?.en,
    r.problemStatement?.fa, r.problemStatement?.en,
    r.mainObjective?.fa, r.mainObjective?.en,
    r.researchQuestions?.fa, r.researchQuestions?.en,
    r.expectedOutputs?.fa, r.expectedOutputs?.en,
    r.necessity?.fa, r.necessity?.en,
    (r.keywordsFa || []).join(" "), (r.keywordsEn || []).join(" "),
    orgs.map((o) => `${o.fa} ${o.en}`).join(" "),
    orgs.map((o) => o.abbr || "").join(" "),
    prog ? `${prog.name.fa} ${prog.name.en}` : "",
    countryText,
    discText,
    typeLabel ? `${typeLabel.fa} ${typeLabel.en}` : "",
    supportLabel ? `${supportLabel.fa} ${supportLabel.en}` : "",
    (r.eligibleApplicantTypes || []).map((t) => `${APPLICANT_TYPES[t]?.fa || ""} ${APPLICANT_TYPES[t]?.en || ""}`).join(" "),
  ];
  const all = spaceNorm(raw.filter(Boolean).join(" "));
  const title = spaceNorm(`${r.fa} ${r.en}`);
  const titleKw = spaceNorm(`${r.fa} ${r.en} ${(r.keywordsFa || []).join(" ")} ${(r.keywordsEn || []).join(" ")}`);
  const idCompact = ["PN" + r.id, r.internalId, r.officialId, r.callCode, r.topicCode]
    .filter(Boolean)
    .map(compactNorm)
    .join(" ");
  return { all, title, titleCompact: title.replace(/\s+/g, ""), titleKwCompact: titleKw.replace(/\s+/g, ""), idCompact };
}
for (const r of opportunities) r._index = buildIndex(r);

// ---- query evaluation -----------------------------------------------------
function evaluate(r, ctx) {
  const { q, qSpace, qCompact, tokens, directTerms, nearTerms, mode, scopeField, excludeTerms, expand } = ctx;
  const idx = r._index;
  if (!q) return { matched: true, score: 0, via: "none" };
  if (excludeTerms.length && excludeTerms.some((t) => hasTerm(idx.all, t))) return { matched: false };

  if (scopeField === "id") {
    return qCompact && idx.idCompact.includes(qCompact) ? { matched: true, score: 1000, via: "id" } : { matched: false };
  }
  if (ctx.exactId && idx.idCompact.includes(qCompact)) {
    return { matched: true, score: 1000, via: "id" };
  }

  const hasLexicon = directTerms !== tokens;
  let score = 0;
  let matched = false;
  let via = "direct";

  if (idx.titleCompact === qCompact) {
    score += 800;
    matched = true;
    via = "exact-title";
  } else if (hasTerm(idx.title, qSpace) || idx.titleCompact.includes(qCompact)) {
    score += 450;
    matched = true;
    via = "title";
  } else if (mode === "phrase") {
    if (hasTerm(idx.all, qSpace)) {
      score += 300;
      matched = true;
      via = "phrase";
    }
  } else if (hasLexicon) {
    const inTitle = directTerms.some((t) => idx.titleKwCompact.includes(t.replace(/\s+/g, "")) || hasTerm(idx.titleKw, t));
    const inAll = directTerms.some((t) => hasTerm(idx.all, t));
    if (inTitle) {
      score += 400;
      matched = true;
      via = "keyword";
    } else if (inAll) {
      score += 150;
      matched = true;
      via = "content";
    }
  } else if (tokens.length) {
    const hits = tokens.map((t) => hasTerm(idx.all, t));
    const titleHits = tokens.filter((t) => hasTerm(idx.titleKw, t)).length;
    if (mode === "any") {
      if (hits.some(Boolean)) {
        score += 60 + titleHits * 25;
        matched = true;
      }
    } else if (hits.every(Boolean)) {
      score += 100 + titleHits * 30;
      matched = true;
    }
  }

  if (!matched && expand && nearTerms.length) {
    if (nearTerms.some((t) => hasTerm(idx.all, t))) {
      score += 10;
      matched = true;
      via = "near";
    }
  }
  if (!matched) return { matched: false };
  return { matched: true, score, via };
}

function buildQuery(params, ctx = {}) {
  const q = String(params.q || "").trim().slice(0, 250);
  const tokens = tokenize(q);
  const qSpace = spaceNorm(q);
  const qCompact = qSpace.replace(/\s+/g, "");
  const lexConcepts = lexiconConceptsFor(q);
  const nearConcepts = nearConceptsFor(q);
  const directTerms = lexConcepts.length ? expansionTerms(lexConcepts) : tokens;
  const nearTerms = expansionTerms(nearConcepts);
  const excludeTerms = tokenize(params.exclude || "");
  const expand = params.expand === "1" || params.expand === true || !!ctx.expandSearch;
  const mode = params.mode || "all";
  const scopeField = params.scopeField || "all";
  const exactId = !!qCompact && opportunities.some(
    (r) =>
      r._index.idCompact === qCompact ||
      compactNorm(r.officialId) === qCompact ||
      compactNorm(r.internalId) === qCompact,
  );
  return { q, qSpace, qCompact, tokens, lexConcepts, nearConcepts, directTerms, nearTerms, excludeTerms, expand, mode, scopeField, exactId };
}

export function searchOpportunities(params = {}, ctx = {}) {
  const query = buildQuery(params, ctx);
  const dedup = new Map();
  let excludedByDedup = 0;
  for (const r of opportunities) {
    if (r.canonicalId) {
      excludedByDedup += 1;
      continue; // republished duplicates are represented by their canonical record
    }
    if (!passesFilters(r, params, ctx)) continue;
    const ev = evaluate(r, query);
    if (!ev.matched) continue;
    dedup.set(r.id, { record: r, score: ev.score, via: ev.via });
  }
  let items = [...dedup.values()];
  items = sortResults(items, params, ctx, query);
  return {
    items: items.map((x) => ({ ...x.record, _score: x.score, _via: x.via })),
    total: items.length,
    query,
    nearConcepts: query.nearConcepts,
    expanded: query.expand,
    excludedByDedup,
  };
}

export function sortResults(entries, params = {}, ctx = {}, query = null) {
  const lang = ctx.lang || "fa";
  const sort = params.sort || (params.q ? "relevance" : "newest");
  const arr = [...entries];
  const validityRank = { verified: 4, needs_review: 3, partial_unknown: 2, outdated: 1, conflicting: 0 };
  switch (sort) {
    case "deadline":
      arr.sort((a, b) => {
        const ad = a.record.daysLeft == null || a.record.acceptanceStatus === "closed" ? Infinity : a.record.daysLeft;
        const bd = b.record.daysLeft == null || b.record.acceptanceStatus === "closed" ? Infinity : b.record.daysLeft;
        return ad - bd;
      });
      break;
    case "remaining":
      arr.sort((a, b) => {
        const ad = a.record.daysLeft == null || a.record.daysLeft < 0 ? -Infinity : a.record.daysLeft;
        const bd = b.record.daysLeft == null || b.record.daysLeft < 0 ? -Infinity : b.record.daysLeft;
        return bd - ad;
      });
      break;
    case "published":
      arr.sort((a, b) => (b.record.publicationDays ?? -9999) - (a.record.publicationDays ?? -9999));
      break;
    case "reviewed":
      arr.sort((a, b) => (b.record.lastReviewedDays ?? -9999) - (a.record.lastReviewedDays ?? -9999));
      break;
    case "changed":
      arr.sort((a, b) => (b.record.lastUpdatedDays ?? -9999) - (a.record.lastUpdatedDays ?? -9999));
      break;
    case "amountDesc":
    case "amountAsc": {
      arr.sort((a, b) => {
        const ca = comparableAmount(a.record);
        const cb = comparableAmount(b.record);
        if (!ca || !cb || ca.currency !== cb.currency) {
          if (!ca && !cb) return 0;
          return ca ? -1 : 1;
        }
        return sort === "amountDesc" ? cb.value - ca.value : ca.value - cb.value;
      });
      break;
    }
    case "alpha":
      arr.sort((a, b) => {
        const av = lang === "fa" ? a.record.fa : a.record.en;
        const bv = lang === "fa" ? b.record.fa : b.record.en;
        return String(av).localeCompare(String(bv), lang === "fa" ? "fa" : "en");
      });
      break;
    case "preference": {
      const profile = ctx.personal?.profile || {};
      const pref = (r) => {
        let s = 0;
        if ((profile.subDisciplineIds || []).includes(r.primaryDiscipline) || profile.mainDisciplineId === r.primaryDiscipline) s += 3;
        if ((profile.preferredSupportTypes || []).includes(r.supportType)) s += 2;
        if ((profile.preferredCountries || []).includes(r.country)) s += 1;
        return s;
      };
      arr.sort((a, b) => pref(b.record) - pref(a.record) || (b.score || 0) - (a.score || 0));
      break;
    }
    case "relevance":
      if (query && query.q) {
        arr.sort((a, b) => (b.score || 0) - (a.score || 0) || (validityRank[b.record.dataValidity] || 0) - (validityRank[a.record.dataValidity] || 0) || (b.record.lastUpdatedDays ?? -9999) - (a.record.lastUpdatedDays ?? -9999));
      } else {
        arr.sort((a, b) => (validityRank[b.record.dataValidity] || 0) - (validityRank[a.record.dataValidity] || 0) || (b.record.lastReviewedDays ?? -9999) - (a.record.lastReviewedDays ?? -9999));
      }
      break;
    default:
      arr.sort((a, b) => (b.record.lastUpdatedDays ?? -9999) - (a.record.lastUpdatedDays ?? -9999));
  }
  return arr;
}

// ---- suggestions & near-term helpers --------------------------------------
export function suggestTerms(query, limit = 8) {
  const q = compactNorm(query);
  if (!q || q.length < 2) return [];
  const out = new Set();
  const pool = [];
  for (const c of concepts) for (const t of [...c.fa, ...c.en]) pool.push(t);
  for (const r of opportunities) {
    pool.push(r.fa, r.en);
    for (const k of [...(r.keywordsFa || []), ...(r.keywordsEn || [])]) pool.push(k);
  }
  for (const d of disciplines) pool.push(d.fa, d.en);
  for (const c of countries) pool.push(c.fa, c.en);
  for (const o of programs) pool.push(o.name.fa, o.name.en);
  for (const term of pool) {
    const tc = compactNorm(term);
    if (!tc || tc === q) continue;
    if (tc.startsWith(q) || tc.includes(q)) out.add(term);
    if (out.size >= limit * 2) break;
  }
  return [...out].slice(0, limit);
}

export function searchHints(query) {
  const lex = lexiconConceptsFor(query);
  const near = nearConceptsFor(query);
  const equivalents = [];
  for (const c of lex) {
    for (const t of c.fa) equivalents.push({ text: t, lang: "fa" });
    for (const t of c.en) equivalents.push({ text: t, lang: "en" });
  }
  const nearTerms = [];
  for (const c of near) {
    for (const t of c.fa.slice(0, 1)) nearTerms.push({ text: t, lang: "fa" });
    for (const t of c.en.slice(0, 1)) nearTerms.push({ text: t, lang: "en" });
  }
  return { equivalents, nearTerms, concepts: lex.map((c) => c.id), nearConceptIds: near.map((c) => c.id) };
}

export function nearMatchCount(query, params = {}, ctx = {}) {
  const near = nearConceptsFor(query);
  if (!near.length) return { count: 0, terms: [] };
  const terms = expansionTerms(near);
  let count = 0;
  for (const r of opportunities) {
    if (r.canonicalId) continue;
    if (!passesFilters(r, params, ctx)) continue;
    if (terms.some((t) => hasTerm(r._index.all, t))) count += 1;
  }
  return { count, terms };
}

export function recordMatchesQuery(r, query) {
  const tokens = tokenize(query);
  if (!tokens.length) return { direct: false, near: false };
  const qSpace = spaceNorm(query);
  const qCompact = qSpace.replace(/\s+/g, "");
  if (hasTerm(r._index.titleKw, qSpace) || hasTerm(r._index.all, qSpace)) return { direct: true, near: false };
  if (r._index.titleCompact === qCompact) return { direct: true, near: false };
  const direct = tokens.every((t) => hasTerm(r._index.all, t));
  if (direct) return { direct: true, near: false };
  const near = nearConceptsFor(query);
  const terms = expansionTerms(near);
  return { direct: false, near: terms.some((t) => hasTerm(r._index.all, t)) };
}

export { daysUntil };

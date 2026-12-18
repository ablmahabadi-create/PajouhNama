// Combines all fixture parts and normalises every record.
// IDs are assigned by array order, so the order of parts must stay fixed.
import { makeRecord, isIranRelated } from "./model.js";
import { part1 } from "./opportunities-part1.js";
import { part2 } from "./opportunities-part2.js";
import { part3 } from "./opportunities-part3.js";
import { part4 } from "./opportunities-part4.js";
import { part5 } from "./opportunities-part5.js";
import { part6 } from "./opportunities-part6.js";
import { part7 } from "./opportunities-part7.js";

const raw = [...part1, ...part2, ...part3, ...part4, ...part5, ...part6, ...part7];

export const opportunities = raw.map((r, i) => makeRecord(r, i + 1));
export const opportunityById = Object.fromEntries(opportunities.map((o) => [o.id, o]));

// Republished records point to their canonical record; only the canonical
// record is shown in result lists.
export function canonicalOf(record) {
  if (record && record.canonicalId) return opportunityById[String(record.canonicalId)] || record;
  return record;
}

// Attach children / previous rounds / next rounds from programme definitions.
import { programs } from "./programs.js";
for (const p of programs) {
  for (const cid of p.childIds || []) {
    const c = opportunityById[String(cid)];
    if (c) c.parentId = p.id;
  }
}

// Derived relations
export function attachRelations() {
  for (const r of opportunities) {
    if (r.parentId) {
      r.parentProgram = programs.find((p) => p.id === r.parentId) || null;
    }
    if (r.programId) r.program = programs.find((p) => p.id === r.programId) || null;
  }
}
attachRelations();

export const datasetStats = {
  totalRecords: opportunities.length,
  opportunities: opportunities.filter((o) => o.recordType === "opportunity").length,
  needs: opportunities.filter((o) => o.recordType === "need").length,
  archive: opportunities.filter((o) => o.recordType === "archive").length,
  iranFocused: opportunities.filter((o) => o.country === "ir").length,
  internationalFocused: opportunities.filter((o) => o.country !== "ir").length,
  iranRelated: opportunities.filter(isIranRelated).length,
  sourcePatterns: [...new Set(opportunities.map((o) => o.sourcePattern))],
};

export { isIranRelated };

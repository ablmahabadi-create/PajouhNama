// English UI strings. Keys are shared with fa.js (checked by scripts/check-locales.mjs).
import dict from "./dict.js";
export default Object.fromEntries(Object.entries(dict).map(([k, v]) => [k, v[1]]));

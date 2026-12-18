// Compatibility shim: strings now live in src/locales/dict.js as [fa, en] pairs.
import dict from "./dict.js";
export default Object.fromEntries(Object.entries(dict).map(([k, v]) => [k, v[0]]));

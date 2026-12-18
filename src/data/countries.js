// Countries / regions used by fixtures. `flag` is an asset code when one exists.
export const countries = [
  { code: "ir", fa: "ایران", en: "Iran", region: { fa: "خاورمیانه", en: "Middle East" }, continent: { fa: "آسیا", en: "Asia" }, flag: "" },
  { code: "de", fa: "آلمان", en: "Germany", region: { fa: "اروپا", en: "Europe" }, continent: { fa: "اروپا", en: "Europe" }, flag: "de" },
  { code: "gb", fa: "بریتانیا", en: "United Kingdom", region: { fa: "اروپا", en: "Europe" }, continent: { fa: "اروپا", en: "Europe" }, flag: "gb" },
  { code: "fr", fa: "فرانسه", en: "France", region: { fa: "اروپا", en: "Europe" }, continent: { fa: "اروپا", en: "Europe" }, flag: "" },
  { code: "ca", fa: "کانادا", en: "Canada", region: { fa: "آمریکای شمالی", en: "North America" }, continent: { fa: "آمریکا", en: "Americas" }, flag: "ca" },
  { code: "au", fa: "استرالیا", en: "Australia", region: { fa: "اقیانوسیه", en: "Oceania" }, continent: { fa: "اقیانوسیه", en: "Oceania" }, flag: "au" },
  { code: "jp", fa: "ژاپن", en: "Japan", region: { fa: "شرق آسیا", en: "East Asia" }, continent: { fa: "آسیا", en: "Asia" }, flag: "" },
  { code: "ch", fa: "سوئیس", en: "Switzerland", region: { fa: "اروپا", en: "Europe" }, continent: { fa: "اروپا", en: "Europe" }, flag: "ch" },
  { code: "nl", fa: "هلند", en: "Netherlands", region: { fa: "اروپا", en: "Europe" }, continent: { fa: "اروپا", en: "Europe" }, flag: "" },
  { code: "us", fa: "آمریکا", en: "United States", region: { fa: "آمریکای شمالی", en: "North America" }, continent: { fa: "آمریکا", en: "Americas" }, flag: "" },
  { code: "cn", fa: "چین", en: "China", region: { fa: "شرق آسیا", en: "East Asia" }, continent: { fa: "آسیا", en: "Asia" }, flag: "" },
  { code: "kr", fa: "کره جنوبی", en: "South Korea", region: { fa: "شرق آسیا", en: "East Asia" }, continent: { fa: "آسیا", en: "Asia" }, flag: "" },
  { code: "tr", fa: "ترکیه", en: "Türkiye", region: { fa: "خاورمیانه", en: "Middle East" }, continent: { fa: "آسیا", en: "Asia" }, flag: "" },
  { code: "in", fa: "هند", en: "India", region: { fa: "جنوب آسیا", en: "South Asia" }, continent: { fa: "آسیا", en: "Asia" }, flag: "" },
  { code: "za", fa: "آفریقای جنوبی", en: "South Africa", region: { fa: "آفریقا", en: "Africa" }, continent: { fa: "آفریقا", en: "Africa" }, flag: "" },
  { code: "eu", fa: "اتحادیه اروپا", en: "European Union", region: { fa: "اروپا", en: "Europe" }, continent: { fa: "اروپا", en: "Europe" }, flag: "eu" },
  { code: "se", fa: "سوئد", en: "Sweden", region: { fa: "اروپا", en: "Europe" }, continent: { fa: "اروپا", en: "Europe" }, flag: "" },
  { code: "br", fa: "برزیل", en: "Brazil", region: { fa: "آمریکای لاتین", en: "Latin America" }, continent: { fa: "آمریکا", en: "Americas" }, flag: "" },
];

export const countryByCode = Object.fromEntries(countries.map((c) => [c.code, c]));
export const countryLabel = (code, lang = "fa") => {
  const c = countryByCode[code];
  return c ? c[lang] : code || "—";
};
export const REGIONS = {
  all: { fa: "همه مناطق", en: "All regions" },
  iran: { fa: "ایران", en: "Iran" },
  europe: { fa: "اروپا", en: "Europe" },
  "north-america": { fa: "آمریکای شمالی", en: "North America" },
  asia: { fa: "آسیا", en: "Asia" },
  oceania: { fa: "اقیانوسیه", en: "Oceania" },
  africa: { fa: "آفریقا", en: "Africa" },
  americas: { fa: "آمریکا", en: "Americas" },
};
export const regionForCountry = (code) => {
  if (code === "ir") return "iran";
  const c = countryByCode[code];
  if (!c) return "";
  if (c.continent.en === "Europe") return "europe";
  if (c.continent.en === "Oceania") return "oceania";
  if (c.continent.en === "Africa") return "africa";
  if (c.continent.en === "Asia") return "asia";
  if (c.code === "ca" || c.code === "us") return "north-america";
  return "americas";
};

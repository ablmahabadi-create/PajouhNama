export type Locale = "fa" | "en";

export const messages: Record<Locale, Record<string, string>> = {
  fa: {
    "app.name": "پژوه‌نما",
    "app.tagline": "کشف و پیگیری فرصت‌های پژوهشی",
    "common.skipToContent": "برو به محتوای اصلی",
    "common.search": "جست‌وجو",
    "common.home": "خانه",
  },
  en: {
    "app.name": "PajouhNama",
    "app.tagline": "Global Research Opportunities Discovery",
    "common.skipToContent": "Skip to main content",
    "common.search": "Search",
    "common.home": "Home",
  },
};

export function getLocaleMessages(locale: Locale) {
  return messages[locale];
}
import dict from "@/locales/dict.js";
import type { Locale } from "@/i18n";

export type Messages = { [key: string]: string | Messages };

type Dictionary = Record<string, [string, string]>;

function expand(localeIndex: 0 | 1): Messages {
  const result: Messages = {};
  const entries = Object.entries(dict as unknown as Dictionary);
  for (const [path, pair] of entries) {
    const value = pair[localeIndex] || pair[0] || path;
    const segments = path.split(".");
    let cursor = result;
    for (const segment of segments.slice(0, -1)) {
      const existing = cursor[segment];
      if (typeof existing !== "object" || existing === null) cursor[segment] = {};
      cursor = cursor[segment] as Messages;
    }
    const key = segments.at(-1);
    if (key) cursor[key] = value;
  }
  return result;
}

export const messages: Record<Locale, Messages> = {
  fa: expand(0),
  en: expand(1),
};

export function getLocaleMessages(locale: Locale): Messages {
  return messages[locale];
}

import { getRequestConfig } from "next-intl/server";
import { isLocale } from "@/i18n";
import { getLocaleMessages } from "./messages";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = requested && isLocale(requested) ? requested : "fa";
  return {
    locale,
    messages: getLocaleMessages(locale),
  };
});

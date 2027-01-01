import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { routing } from "./routing";

type Messages = { [key: string]: string | Messages };

// Missing keys in a locale file fall back to English instead of erroring.
function mergeMessages(base: Messages, override: Messages): Messages {
  const out: Messages = { ...base };
  for (const [key, value] of Object.entries(override)) {
    const current = out[key];
    out[key] = typeof value === "object" && value !== null && !Array.isArray(value) && typeof current === "object" && current !== null && !Array.isArray(current)
      ? mergeMessages(current, value)
      : value;
  }
  return out;
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  const localeMessages = (await import(`../messages/${locale}.json`)).default as Messages;
  const messages = locale === routing.defaultLocale
    ? localeMessages
    : mergeMessages((await import("../messages/en.json")).default as Messages, localeMessages);
  return { locale, messages };
});

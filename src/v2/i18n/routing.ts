import { defineRouting } from "next-intl/routing";
import { localeCodes, defaultLocale } from "../lib/i18n/locales";

// Mounted inside the main app: every locale lives under /v2/<locale>.
export const routing = defineRouting({
  locales: localeCodes,
  defaultLocale,
  localePrefix: {
    mode: "always",
    prefixes: Object.fromEntries(localeCodes.map((code) => [code, `/v2/${code}`])),
  },
});

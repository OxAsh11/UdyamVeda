export const locales = [
  { code: "en",  name: "English",    dir: "ltr" },
  { code: "hi",  name: "हिन्दी",       dir: "ltr" },
  { code: "bn",  name: "বাংলা",        dir: "ltr" },
  { code: "ta",  name: "தமிழ்",        dir: "ltr" },
  { code: "te",  name: "తెలుగు",       dir: "ltr" },
  { code: "mr",  name: "मराठी",        dir: "ltr" },
  { code: "gu",  name: "ગુજરાતી",      dir: "ltr" },
  { code: "kn",  name: "ಕನ್ನಡ",        dir: "ltr" },
  { code: "ml",  name: "മലയാളം",       dir: "ltr" },
  { code: "pa",  name: "ਪੰਜਾਬੀ",       dir: "ltr" },
  { code: "or",  name: "ଓଡ଼ିଆ",        dir: "ltr" },
  { code: "as",  name: "অসমীয়া",       dir: "ltr" },
  { code: "mai", name: "मैथिली",       dir: "ltr" },
  { code: "kok", name: "कोंकणी",       dir: "ltr" },
  { code: "ne",  name: "नेपाली",       dir: "ltr" },
  { code: "mni", name: "মৈতৈলোন্",   dir: "ltr" },
  { code: "brx", name: "बड़ो",        dir: "ltr" },
  { code: "doi", name: "डोगरी",       dir: "ltr" },
  { code: "sat", name: "ᱥᱟᱱᱛᱟᱲᱤ",   dir: "ltr" },
  { code: "sa",  name: "संस्कृतम्",   dir: "ltr" },
  { code: "ur",  name: "اردو",        dir: "rtl" },
  { code: "sd",  name: "سنڌي",        dir: "rtl" },
  { code: "ks",  name: "کٲشُر",       dir: "rtl" },
] as const;

export type LocaleCode = (typeof locales)[number]["code"];
export const localeCodes = locales.map((l) => l.code) as [LocaleCode, ...LocaleCode[]];
export const defaultLocale: LocaleCode = "en";

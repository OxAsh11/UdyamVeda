export const SECTOR_VALUES = ["agriculture", "manufacturing", "services", "technology", "retail", "other"] as const;
export const STAGE_VALUES = ["idea", "early", "growth", "established"] as const;
/** Legal business form (stored in businesses.entity_type). */
export const ENTITY_TYPE_VALUES = ["sole", "partnership", "llp", "pvt_ltd", "cooperative", "other"] as const;
/** Beneficiary category (stored in businesses.founder_type). Matches questions seed. */
export const FOUNDER_TYPE_VALUES = ["general", "woman", "sc_st", "obc", "differently_abled", "ex_serviceman"] as const;
export const CAPITAL_VALUES = ["<1L", "1L-10L", "10L-50L", "50L-5Cr", ">5Cr"] as const;
export const EMPLOYEE_VALUES = ["0", "1-5", "6-20", "21-100", "100+"] as const;
export const STATE_VALUES = [
  "andhra-pradesh", "arunachal-pradesh", "assam", "bihar", "chhattisgarh", "delhi", "goa", "gujarat", "haryana", "himachal-pradesh", "jharkhand", "karnataka", "kerala", "madhya-pradesh", "maharashtra", "manipur", "meghalaya", "mizoram", "nagaland", "odisha", "punjab", "rajasthan", "sikkim", "tamil-nadu", "telangana", "tripura", "uttar-pradesh", "uttarakhand", "west-bengal",
  "jammu-and-kashmir", "ladakh", "puducherry", "chandigarh", "daman-and-diu", "dadra-and-nagar-haveli", "lakshadweep", "andaman-and-nicobar",
] as const;

export type ComplianceItem = {
  id: string;
  category: string;
  unlocks_schemes: boolean;
};

export const COMPLIANCE_ITEMS: ComplianceItem[] = [
  { id: "pan", category: "tax", unlocks_schemes: true },
  { id: "udyam", category: "msme", unlocks_schemes: true },
  { id: "gst", category: "tax", unlocks_schemes: true },
  { id: "current_account", category: "banking", unlocks_schemes: false },
  { id: "shops_act", category: "legal", unlocks_schemes: false },
  { id: "itr", category: "tax", unlocks_schemes: true },
  { id: "dsc", category: "digital", unlocks_schemes: false },
  { id: "gem", category: "digital", unlocks_schemes: true },
  { id: "trade_licence", category: "legal", unlocks_schemes: false },
  { id: "epf", category: "labour", unlocks_schemes: false },
];

export type RegistrationGuide = {
  steps: string[];
  portal_url: string;
  portal_label: string;
};

export const REGISTRATION_GUIDES: Record<string, RegistrationGuide> = {
  pan: {
    steps: ["pan.step1", "pan.step2", "pan.step3", "pan.step4"],
    portal_url: "https://www.incometax.gov.in/iec/foportal/",
    portal_label: "pan.portal",
  },
  udyam: {
    steps: ["udyam.step1", "udyam.step2", "udyam.step3", "udyam.step4", "udyam.step5"],
    portal_url: "https://udyamregistration.gov.in",
    portal_label: "udyam.portal",
  },
  gst: {
    steps: ["gst.step1", "gst.step2", "gst.step3", "gst.step4", "gst.step5"],
    portal_url: "https://www.gst.gov.in",
    portal_label: "gst.portal",
  },
  current_account: {
    steps: ["current_account.step1", "current_account.step2", "current_account.step3"],
    portal_url: "https://www.rbi.org.in",
    portal_label: "current_account.portal",
  },
  shops_act: {
    steps: ["shops_act.step1", "shops_act.step2", "shops_act.step3"],
    portal_url: "https://shramsuvidha.gov.in",
    portal_label: "shops_act.portal",
  },
  itr: {
    steps: ["itr.step1", "itr.step2", "itr.step3", "itr.step4"],
    portal_url: "https://www.incometax.gov.in",
    portal_label: "itr.portal",
  },
  dsc: {
    steps: ["dsc.step1", "dsc.step2", "dsc.step3"],
    portal_url: "https://www.cca.gov.in",
    portal_label: "dsc.portal",
  },
  gem: {
    steps: ["gem.step1", "gem.step2", "gem.step3", "gem.step4"],
    portal_url: "https://gem.gov.in",
    portal_label: "gem.portal",
  },
  trade_licence: {
    steps: ["trade_licence.step1", "trade_licence.step2", "trade_licence.step3"],
    portal_url: "https://services.india.gov.in",
    portal_label: "trade_licence.portal",
  },
  epf: {
    steps: ["epf.step1", "epf.step2", "epf.step3", "epf.step4"],
    portal_url: "https://www.epfindia.gov.in",
    portal_label: "epf.portal",
  },
};

export type EntityRecommendation = "sole" | "partnership" | "llp" | "pvt_ltd";

export function recommendEntity(
  teamSize: "solo" | "small" | "large",
  capital: "low" | "medium" | "high",
  liability: "full" | "limited"
): EntityRecommendation {
  if (liability === "full" && teamSize === "solo") return "sole";
  if (liability === "full" && teamSize === "small") return "partnership";
  if (liability === "limited" && capital === "low") return "llp";
  return "pvt_ltd";
}

const OPTION_KEY_OVERRIDES: Record<string, string> = {
  pvt_ltd: "pvtLtd", "<1L": "lt1L", ">5Cr": "gt5Cr",
  "1-5": "1to5", "6-20": "6to20", "21-100": "21to100", "100+": "100plus",
};
/** Maps a stored option value to its key under `options.*` in messages/*.json. */
export const optionKey = (value: string) => OPTION_KEY_OVERRIDES[value] ?? value.replace(/[^a-zA-Z0-9]/g, "");

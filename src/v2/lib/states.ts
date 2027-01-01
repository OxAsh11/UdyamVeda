export const stateSlugs = [
  "delhi",
  "gujarat",
  "maharashtra",
  "karnataka",
  "tamil-nadu",
  "andhra-pradesh",
  "telangana",
  "kerala",
  "rajasthan",
  "uttar-pradesh",
  "madhya-pradesh",
  "west-bengal",
  "bihar",
  "punjab",
  "haryana",
  "odisha",
  "assam",
  "jharkhand",
  "chhattisgarh",
  "uttarakhand",
  "himachal-pradesh",
  "goa",
  "manipur",
  "meghalaya",
  "mizoram",
  "nagaland",
  "arunachal-pradesh",
  "sikkim",
  "tripura",
  "jammu-and-kashmir",
  "puducherry",
  "chandigarh",
] as const;

export type StateSlug = (typeof stateSlugs)[number];

export function isStateSlug(value: string): value is StateSlug {
  return (stateSlugs as readonly string[]).includes(value);
}

export function toSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function matchProfile(business, scheme) {
  const bSector = typeof business?.sector === "string" ? business.sector.trim().toLowerCase() : "";
  const bState = typeof business?.state === "string" ? business.state.trim().toLowerCase() : "";
  const sCategory = typeof scheme?.category === "string" ? scheme.category.trim().toLowerCase() : "";
  const sState = typeof scheme?.state === "string" ? scheme.state.trim().toLowerCase() : "";
  const sector = Boolean(bSector && sCategory && bSector === sCategory);
  // A central scheme is not claimed as a "state match": only an equal scheme state counts.
  const state = Boolean(bState && sState && bState === sState);
  return { sector, state };
}

// Moves answers saved under the older fact dictionary to the facts that replace
// them (PRD Area 1, Table 6.1). Each returns undefined or null when the old
// answer does not settle the new fact, so the founder is asked instead of the
// answer being guessed.

export function collectiveMemberFromFpo(fpoMember: unknown): string[] | undefined {
  // "Not an FPO member" says nothing about cooperatives or SHGs.
  return fpoMember === true ? ['fpo'] : undefined
}

export function ownersCountFromEntity(entityType: unknown): 'one' | undefined {
  return entityType === 'proprietorship' || entityType === 'not_registered' ? 'one' : undefined
}

export function districtCodeFromName(name: unknown, districts: readonly { code: string; name: string }[]): string | null {
  if (typeof name !== 'string') return null
  const typed = name.trim().toLowerCase()
  return districts.find(district => district.name.trim().toLowerCase() === typed)?.code ?? null
}

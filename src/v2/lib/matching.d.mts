export type MatchStatus = "match" | "partial" | "no_data";
export type MatchResult = { status: MatchStatus; matched: string[]; unmatched: string[]; unchecked: string[]; boosts: string[] };
export type EligibilityRow = { scheme_slug: string; field: string; value: string };
export type BusinessAnswers = Record<string, string | null | undefined>;
export function normalizeAnswer(value: unknown): string;
export function shouldBackfillEntityType(value: unknown): boolean;
export function matchScheme(business: BusinessAnswers | null | undefined, rows: EligibilityRow[] | null | undefined): MatchResult;
export const ENTITY_TYPE_VALUES: Set<string>;
export const BENEFICIARY_VALUES: Set<string>;

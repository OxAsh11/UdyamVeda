// The new app is mounted at /v2 inside this repo. Raw paths that bypass the
// next-intl helpers (redirect(), router.push(), <Link>) must carry the prefix.
export const BASE_PATH = "/v2";

/** Prefix an in-app root-relative path with /v2. Idempotent; leaves external URLs alone. */
export function withBase(path: string): string {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  if (path === BASE_PATH || path.startsWith(`${BASE_PATH}/`) || path.startsWith(`${BASE_PATH}?`)) return path;
  return `${BASE_PATH}${path}`;
}

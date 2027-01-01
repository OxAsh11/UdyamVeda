// Read-time guard for outbound scheme links. Source websites can be hijacked after we import them
// (e.g. an expired domain redirecting to gambling spam), so links are filtered when read.
// The rules live in config/link-policy.json (shared with the sync scripts and the weekly audit).
import policy from "@/../v2/config/link-policy.json";
import { cleanUrl } from "./link-policy.mjs";

export function safeExternalUrl(value: string | null | undefined): string | null {
  return cleanUrl(value, policy);
}

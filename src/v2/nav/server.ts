import { permanentRedirect as nextPermanentRedirect, redirect as nextRedirect } from "next/navigation";
import { withBase } from "@/v2/lib/base-path";

type RedirectKind = Parameters<typeof nextRedirect>[1];

// next/navigation redirects, but /v2-aware: the proxy adds the locale if missing.
export function redirect(url: string, type?: RedirectKind): never {
  return nextRedirect(withBase(url), type);
}
export function permanentRedirect(url: string, type?: RedirectKind): never {
  return nextPermanentRedirect(withBase(url), type);
}

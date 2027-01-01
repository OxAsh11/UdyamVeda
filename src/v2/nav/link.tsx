"use client";

import NextLink from "next/link";
import { useLocale } from "next-intl";
import type { ComponentProps } from "react";
import { BASE_PATH, withBase } from "@/v2/lib/base-path";

// next/link, but plain string hrefs to in-app paths get /v2/<locale> so they stay in the new app and the user's language.
export default function Link({ href, ...props }: ComponentProps<typeof NextLink>) {
  const locale = useLocale();
  let target = href;
  if (typeof href === "string" && href.startsWith("/") && !href.startsWith("//")) {
    target = href === BASE_PATH || href.startsWith(`${BASE_PATH}/`) ? href : withBase(`/${locale}${href === "/" ? "" : href}`);
  }
  return <NextLink {...props} href={target} />;
}

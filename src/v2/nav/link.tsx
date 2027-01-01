import NextLink from "next/link";
import type { ComponentProps } from "react";
import { withBase } from "@/v2/lib/base-path";

// next/link, but plain string hrefs to in-app paths get the /v2 prefix.
export default function Link({ href, ...props }: ComponentProps<typeof NextLink>) {
  return <NextLink {...props} href={typeof href === "string" ? withBase(href) : href} />;
}

"use client";

import { useRouter as useNextRouter } from "next/navigation";
import { useMemo } from "react";
import { withBase } from "@/v2/lib/base-path";

type Router = ReturnType<typeof useNextRouter>;

// next/navigation router, but push/replace/prefetch accept in-app paths without the /v2 prefix.
export function useRouter(): Router {
  const router = useNextRouter();
  return useMemo<Router>(
    () => ({
      ...router,
      push: (href, options) => router.push(withBase(href), options),
      replace: (href, options) => router.replace(withBase(href), options),
      prefetch: (href, options) => router.prefetch(withBase(href), options),
    }),
    [router],
  );
}

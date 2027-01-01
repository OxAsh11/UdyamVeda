import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// next-intl powers the new app mounted at /v2 (src/v2).
const withNextIntl = createNextIntlPlugin("./src/v2/i18n/request.ts");

// Scheme slug renames: old slug -> current slug. Add an entry whenever a
// slug changes so existing links keep working (308 permanent).
const SLUG_REDIRECTS: Array<[string, string]> = [
  [
    "moca-production-linked-incentive-drones-components-closed",
    "moca-production-linked-incentive-drones-components",
  ],
];

const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
  },
  async redirects() {
    return SLUG_REDIRECTS.flatMap(([from, to]) => [
      { source: `/schemes/${from}`, destination: `/schemes/${to}`, permanent: true },
      {
        source: `/dashboard/schemes/${from}`,
        destination: `/dashboard/schemes/${to}`,
        permanent: true,
      },
    ]);
  },
};

export default withNextIntl(nextConfig);

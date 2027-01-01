import { NextResponse } from "next/server";
import { withBase } from "@/v2/lib/base-path";

// A route handler (not app/manifest.ts): Next only supports file-based manifests at the app root,
// and the root manifest belongs to the main site. This one is scoped to /v2.
export function GET() {
  return NextResponse.json(
    {
      name: "UdyamVeda",
      short_name: "UdyamVeda",
      description: "Discover government schemes, grants, subsidies and support.",
      start_url: withBase("/"),
      scope: withBase("/"),
      display: "standalone",
      background_color: "#faf8f4",
      theme_color: "#1f5a4a",
      lang: "en-IN",
      icons: [
        { src: withBase("/icon"), sizes: "512x512", type: "image/png", purpose: "any" },
        { src: withBase("/apple-icon"), sizes: "180x180", type: "image/png" },
      ],
    },
    { headers: { "Content-Type": "application/manifest+json" } },
  );
}

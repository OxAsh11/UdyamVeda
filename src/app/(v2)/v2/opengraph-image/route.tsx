import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

export async function GET() {
  const svg = await readFile(path.join(process.cwd(), "public/v2/brand/udyamveda-logo-horizontal.svg"));
  const logo = `data:image/svg+xml;base64,${svg.toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#FBF5EC", gap: 40 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} width={880} height={192} alt="" />
        <div style={{ display: "flex", fontSize: 38, color: "#3B2A20" }}>Source-linked Indian government schemes</div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}

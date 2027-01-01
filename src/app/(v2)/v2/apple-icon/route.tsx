import { ImageResponse } from "next/og";
import { BrandMark } from "@/v2/lib/brand-mark";

export function GET() {
  return new ImageResponse(<BrandMark size={180} />, { width: 180, height: 180 });
}

// Root layout — required by Next.js App Router.
// Initial lang/dir come from the inline script below; LocaleHtmlAttrs keeps them in sync on navigation.
import type { Metadata, Viewport } from "next";
import { defaultLocale, localeCodes, locales } from "@/v2/lib/i18n/locales";
import { withBase } from "@/v2/lib/base-path";
import "./globals.css";
import "./theme.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3012"),
  title: { default: "UdyamVeda - Indian Government Scheme Discovery", template: "%s | UdyamVeda" },
  description: "Discover Indian government schemes. Source-linked, searchable, and kept up to date.",
  applicationName: "UdyamVeda",
  manifest: withBase("/manifest.webmanifest"),
  appleWebApp: { capable: true, statusBarStyle: "default", title: "UdyamVeda" },
  formatDetection: { telephone: false },
  openGraph: { type: "website", images: [withBase("/opengraph-image")], siteName: "UdyamVeda", title: "UdyamVeda - Indian Government Scheme Discovery", description: "Discover Indian government schemes. Source-linked, searchable, and kept up to date." },
  twitter: { card: "summary_large_image", images: [withBase("/opengraph-image")], title: "UdyamVeda - Indian Government Scheme Discovery", description: "Discover Indian government schemes. Source-linked, searchable, and kept up to date." },
  icons: {
    icon: [
      { url: withBase("/brand/udyamveda-mark.svg?v=2"), type: "image/svg+xml" },
      { url: withBase("/icon?v=2"), type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: withBase("/apple-icon?v=2") }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#1f5a4a",
};

const themeInit = `(function(){try{var k='udyamvedanewsite-theme';var t=localStorage.getItem(k);if(t==='dark')document.documentElement.dataset.theme='dark';}catch(e){}})();`;
const rtlCodes = locales.filter((l) => l.dir === "rtl").map((l) => l.code);
const htmlAttrsInit = `(function(){try{var c=location.pathname.split('/')[2];var all=${JSON.stringify(localeCodes)};var rtl=${JSON.stringify(rtlCodes)};if(all.indexOf(c)<0)c=${JSON.stringify(defaultLocale)};var d=document.documentElement;d.lang=c;d.dir=rtl.indexOf(c)>-1?'rtl':'ltr';}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html suppressHydrationWarning>
      <body className="min-h-screen" suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: htmlAttrsInit }} />
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        {children}
      </body>
    </html>
  );
}

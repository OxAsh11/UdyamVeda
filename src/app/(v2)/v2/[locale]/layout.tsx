import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { AppChrome } from "@/v2/components/app-chrome";
import { CookieBanner } from "@/v2/components/cookie-banner";
import { LocaleHtmlAttrs } from "@/v2/components/locale-html-attrs";
import { routing } from "@/v2/i18n/routing";
import { locales } from "@/v2/lib/i18n/locales";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const dir = locales.find((l) => l.code === locale)?.dir ?? "ltr";
  const messages = await getMessages();

  return (
    <NextIntlClientProvider messages={messages}>
      <LocaleHtmlAttrs locale={locale} dir={dir} />
      <AppChrome>{children}</AppChrome>
      <CookieBanner />
    </NextIntlClientProvider>
  );
}

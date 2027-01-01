"use server";

import { getLocale } from "next-intl/server";
import { redirect } from "@/v2/i18n/navigation";
import { createClient } from "@/v2/lib/supabase/server";

export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect({ href: "/login", locale: await getLocale() });
}

import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { safeNextPath } from "@/v2/lib/auth/next-path";
import { withBase } from "@/v2/lib/base-path";
import { createClient } from "@/v2/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const next = safeNextPath(searchParams.get("next"));
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  const supabase = await createClient();
  const { error } = code
    ? await supabase.auth.exchangeCodeForSession(code)
    : tokenHash && type
      ? await supabase.auth.verifyOtp({ token_hash: tokenHash, type })
      : { error: new Error("Missing confirmation code") };

  if (error) {
    const loginUrl = new URL(withBase("/login"), origin);
    loginUrl.searchParams.set("error", "confirmation");
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.redirect(new URL(withBase(next), origin));
}

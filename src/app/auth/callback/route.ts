import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";
  const type = searchParams.get("type");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // Handle email verification success
      if (type === "signup" || type === "email_change") {
        return NextResponse.redirect(`${origin}/dashboard?verified=true`);
      }
      // Handle password reset - redirect to reset password page
      if (type === "recovery") {
        return NextResponse.redirect(`${origin}/reset-password`);
      }
      return NextResponse.redirect(`${origin}${next}`);
    }

    // Handle specific errors
    if (error.message.includes("expired")) {
      return NextResponse.redirect(`${origin}/login?error=expired`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth`);
}

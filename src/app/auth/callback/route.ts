import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabaseServer";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const origin = url.origin;

  if (code) {
    try {
      const supabase = await createSupabaseServer();
      await supabase.auth.exchangeCodeForSession(code);
    } catch {}
  }
  return NextResponse.redirect(`${origin}/start`);
}

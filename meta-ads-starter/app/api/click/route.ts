import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: NextRequest) {
  // Telemetry only: never turn raw clicks directly into payable earnings.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return NextResponse.json({ error: "Server not configured" }, { status: 503 });
  const body = await req.json().catch(() => null);
  if (!body || typeof body.linkId !== "string" || body.linkId.length > 80) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const { error } = await supabase.from("click_events").insert({
    link_id: body.linkId,
    referrer_host: safeHost(req.headers.get("referer")),
    user_agent: (req.headers.get("user-agent") || "").slice(0, 500),
    source: "web"
  });
  if (error) return NextResponse.json({ error: "Could not record event" }, { status: 500 });
  return NextResponse.json({ recorded: true, payable: false });
}
function safeHost(raw: string | null) {
  if (!raw) return null;
  try { return new URL(raw).hostname.slice(0, 253); } catch { return null; }
}

import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/auth";
import { toCsv } from "@/lib/csv";
import { STAGES } from "@/config/leads";
import type { Lead } from "@/lib/types";

/** All leads as a CSV file (admins only). Optional filters: ?status=new&days=30 */
export async function GET(req: NextRequest) {
  const profile = await getProfile();
  if (!profile) return NextResponse.redirect(new URL("/login", req.url));
  if (profile.role !== "admin") return new NextResponse("Forbidden", { status: 403 });

  const status = req.nextUrl.searchParams.get("status");
  const days = Number.parseInt(req.nextUrl.searchParams.get("days") ?? "", 10);
  const supabase = await createClient();
  let q = supabase.from("leads").select("*").order("created_at", { ascending: false }).limit(5000);
  if (status && STAGES.some((s) => s.value === status)) q = q.eq("status", status);
  if (Number.isFinite(days) && days > 0) q = q.gte("created_at", new Date(Date.now() - days * 86400000).toISOString());
  const { data, error } = await q;
  if (error) return new NextResponse("Could not load leads", { status: 500 });

  const leads = (data ?? []) as Lead[];
  const csv = toCsv([
    ["Received (UTC)", "Name", "Email", "WhatsApp", "Country", "Who they are", "Interested in", "Message", "Stage", "Follow up on", "Came from page", "First page seen", "Referrer", "UTM source", "UTM medium", "UTM campaign", "Type"],
    ...leads.map((l) => [
      l.created_at.slice(0, 16).replace("T", " "), l.full_name, l.email, l.whatsapp, l.country, l.segment, l.interest, l.message,
      STAGES.find((s) => s.value === l.status)?.label ?? l.status, l.follow_up_on, l.source_page, l.landing_page, l.referrer,
      l.utm_source, l.utm_medium, l.utm_campaign, l.kind,
    ]),
  ]);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="hindi-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}

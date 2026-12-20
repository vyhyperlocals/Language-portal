import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/auth";
import { buildIcs } from "@/lib/ics";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** One live class as a calendar file. Row level security decides whether you may see the class. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await getProfile();
  if (!profile) return NextResponse.redirect(new URL("/login", req.url));
  if (!UUID.test(id)) return new NextResponse("Not found", { status: 404 });

  const supabase = await createClient();
  const { data } = await supabase
    .from("live_sessions")
    .select("id, title, starts_at, duration_min, meeting_url, notes, cohort:cohorts(title, course:courses(title))")
    .eq("id", id)
    .maybeSingle();
  if (!data) return new NextResponse("Not found", { status: 404 });
  const s = data as unknown as {
    id: string; title: string; starts_at: string; duration_min: number; meeting_url: string | null; notes: string | null;
    cohort: { title: string; course: { title: string } | null } | null;
  };
  const ics = buildIcs(
    [{ uid: s.id, title: `${s.title} (Hindi class)`, startsAt: s.starts_at, durationMin: s.duration_min, url: s.meeting_url, description: [s.cohort?.course?.title, s.notes].filter(Boolean).join("\n") }],
    "Hindi Universe Live",
  );
  return new NextResponse(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="hindi-class.ics"',
      "Cache-Control": "private, no-store",
    },
  });
}

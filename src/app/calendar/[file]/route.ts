import { NextResponse } from "next/server";
import { createPublicClient } from "@/lib/supabase/server";
import { buildIcs } from "@/lib/ics";

const TOKEN = /^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.ics$/i;

interface FeedRow {
  id: string;
  title: string;
  starts_at: string;
  duration_min: number;
  meeting_url: string | null;
  notes: string | null;
  course_title: string;
  cohort_title: string;
}

/**
 * A private calendar feed to subscribe to from Google Calendar, Apple Calendar or Outlook.
 * Calendar apps cannot log in, so the secret token in the address is the key. Learners can replace it any time.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const m = TOKEN.exec(file);
  if (!m) return new NextResponse("Not found", { status: 404 });

  const { data, error } = await createPublicClient().rpc("calendar_feed", { p_token: m[1] });
  if (error) return new NextResponse("Unavailable", { status: 503 });
  const rows = (data ?? []) as FeedRow[];

  const ics = buildIcs(
    rows.map((r) => ({
      uid: r.id,
      title: `${r.title} (Hindi class)`,
      startsAt: r.starts_at,
      durationMin: r.duration_min,
      url: r.meeting_url,
      description: [r.course_title, r.cohort_title, r.notes].filter(Boolean).join("\n"),
    })),
    "Hindi Universe Live classes",
  );
  return new NextResponse(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Cache-Control": "private, max-age=900",
      "X-Robots-Tag": "noindex",
    },
  });
}

import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/auth";
import { parseVocab, vocabToAnki, vocabToCsv, type VocabItem } from "@/lib/vocab";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Downloads a lesson's (or a whole course's) vocabulary as CSV or as an Anki import file. */
export async function GET(req: NextRequest) {
  const profile = await getProfile();
  if (!profile) return NextResponse.redirect(new URL("/login", req.url));

  const slug = req.nextUrl.searchParams.get("course") ?? "";
  const lessonId = req.nextUrl.searchParams.get("lesson") ?? "";
  const format = req.nextUrl.searchParams.get("format") === "anki" ? "anki" : "csv";
  if (!/^[a-z0-9-]+$/.test(slug)) return new NextResponse("Not found", { status: 404 });

  const supabase = await createClient();
  const { data: course } = await supabase.from("courses").select("id, title").eq("slug", slug).maybeSingle();
  if (!course) return new NextResponse("Not found", { status: 404 });

  // Row level security only returns lessons this person may read.
  let q = supabase.from("lessons").select("title, content, position").eq("course_id", course.id).order("position");
  if (lessonId) {
    if (!UUID.test(lessonId)) return new NextResponse("Not found", { status: 404 });
    q = q.eq("id", lessonId);
  }
  const { data: lessons } = await q;
  const seen = new Set<string>();
  const items: VocabItem[] = [];
  for (const l of (lessons ?? []) as { content: string | null }[]) {
    for (const v of parseVocab(l.content)) {
      const key = `${v.hindi}|${v.english}`;
      if (!seen.has(key)) {
        seen.add(key);
        items.push(v);
      }
    }
  }
  if (items.length === 0) return new NextResponse("No vocabulary found", { status: 404 });

  const body = format === "anki" ? vocabToAnki(items, `Hindi · ${course.title}`) : vocabToCsv(items);
  const name = `hindi-vocabulary-${slug}${lessonId ? "-lesson" : ""}.${format === "anki" ? "txt" : "csv"}`;
  return new NextResponse(body, {
    headers: {
      "Content-Type": format === "anki" ? "text/plain; charset=utf-8" : "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "private, no-store",
    },
  });
}

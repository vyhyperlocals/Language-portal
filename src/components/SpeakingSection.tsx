import { createClient } from "@/lib/supabase/server";
import { LocalTime } from "@/components/LocalTime";
import { SpeakingRecorder } from "@/components/SpeakingRecorder";
import { SubmitButton } from "@/components/SubmitButton";
import { RUBRIC, SCALE, type Rubric } from "@/config/rubric";
import { deleteSpeakingSubmission } from "@/app/learn/actions";

interface Row {
  id: string;
  audio_path: string;
  duration_sec: number | null;
  learner_note: string | null;
  status: "submitted" | "reviewed";
  rubric: Rubric | null;
  feedback: string | null;
  created_at: string;
  reviewed_at: string | null;
}

/** The learner's recorder and their past recordings, with the tutor's rubric feedback. */
export async function SpeakingSection({
  courseId,
  lessonId,
  learnerId,
  redirectTo,
  canRecord,
}: {
  courseId: string;
  lessonId: string;
  learnerId: string;
  redirectTo: string;
  canRecord: boolean;
}) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("speaking_submissions")
    .select("id, audio_path, duration_sec, learner_note, status, rubric, feedback, created_at, reviewed_at")
    .eq("lesson_id", lessonId)
    .eq("learner_id", learnerId)
    .order("created_at", { ascending: false })
    .limit(20);
  const rows = (data ?? []) as Row[];

  const signed = rows.length
    ? await supabase.storage.from("speaking").createSignedUrls(rows.map((r) => r.audio_path), 3600)
    : { data: [] as { path: string | null; signedUrl: string }[] };
  const urlFor = new Map((signed.data ?? []).map((s) => [s.path, s.signedUrl]));

  return (
    <section id="speaking" aria-labelledby="speaking-heading" className="scroll-mt-24 space-y-4">
      <h2 id="speaking-heading" className="font-display text-2xl font-bold text-navy-900">Your speaking practice</h2>
      {canRecord && <SpeakingRecorder lessonId={lessonId} courseId={courseId} learnerId={learnerId} />}

      {rows.length > 0 && (
        <ul className="space-y-3">
          {rows.map((r) => {
            const scores = RUBRIC.filter((c) => r.rubric?.[c.key]);
            return (
              <li key={r.id} className="card">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm text-stone-700">
                    <LocalTime iso={r.created_at} />
                    {r.duration_sec ? ` · ${Math.floor(r.duration_sec / 60)}:${String(r.duration_sec % 60).padStart(2, "0")}` : ""}
                  </p>
                  <span className={r.status === "reviewed" ? "badge" : "badge-muted"}>{r.status === "reviewed" ? "Feedback ready" : "Waiting for your tutor"}</span>
                </div>
                {urlFor.get(r.audio_path) ? (
                  <audio src={urlFor.get(r.audio_path) ?? undefined} controls preload="none" className="mt-3 w-full" />
                ) : (
                  <p className="mt-3 text-sm text-stone-600">This recording is not available to play right now.</p>
                )}
                {r.learner_note && <p className="hindi mt-2 text-sm text-stone-700">Your note: {r.learner_note}</p>}

                {r.status === "reviewed" && (
                  <div className="mt-4 rounded-xl bg-orange-50 p-4 ring-1 ring-orange-200">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-orange-800">Tutor feedback</p>
                    {scores.length > 0 && (
                      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                        {scores.map((c) => {
                          const v = r.rubric![c.key]!;
                          return (
                            <li key={c.key}>
                              <p className="flex justify-between text-sm text-stone-800"><span>{c.label}</span><span className="font-semibold">{v}/5 · {SCALE[v - 1]?.label}</span></p>
                              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white" role="progressbar" aria-valuenow={v} aria-valuemin={1} aria-valuemax={5} aria-label={`${c.label} score`}>
                                <div className="h-full rounded-full bg-orange-600" style={{ width: `${v * 20}%` }} />
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                    {r.feedback && <p className="hindi mt-3 whitespace-pre-wrap text-stone-900">{r.feedback}</p>}
                  </div>
                )}

                {r.status === "submitted" && (
                  <form action={deleteSpeakingSubmission} className="mt-3">
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="redirect_to" value={redirectTo} />
                    <SubmitButton className="text-sm text-stone-600 underline hover:text-red-700" pendingText="…">Delete this recording</SubmitButton>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { Flash } from "@/components/Flash";
import { LocalTime } from "@/components/LocalTime";
import { SubmitButton } from "@/components/SubmitButton";
import { TemplatePicker, type ReplyTemplate } from "@/components/TemplatePicker";
import { RUBRIC, SCALE, type Rubric } from "@/config/rubric";
import { reviewSpeaking } from "../../actions";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface Row {
  id: string;
  learner_id: string;
  audio_path: string;
  duration_sec: number | null;
  learner_note: string | null;
  status: "submitted" | "reviewed";
  rubric: Rubric | null;
  feedback: string | null;
  created_at: string;
  learner: { full_name: string | null; email: string | null } | null;
  lesson: { title: string; content: string | null } | null;
  course: { title: string } | null;
}

export default async function ReviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await requireRole(["tutor", "admin"]);
  const { id } = await params;
  const { error } = await searchParams;
  if (!UUID.test(id)) notFound();
  const supabase = await createClient();

  const { data } = await supabase
    .from("speaking_submissions")
    .select("id, learner_id, audio_path, duration_sec, learner_note, status, rubric, feedback, created_at, learner:profiles!learner_id(full_name, email), lesson:lessons(title, content), course:courses(title)")
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();
  const r = data as unknown as Row;

  const [{ data: signed }, { data: tpl }] = await Promise.all([
    supabase.storage.from("speaking").createSignedUrl(r.audio_path, 3600),
    supabase.from("reply_templates").select("id, title, body, owner_id").order("title"),
  ]);
  const templates: ReplyTemplate[] = ((tpl ?? []) as { id: string; title: string; body: string; owner_id: string | null }[]).map((t) => ({
    id: t.id, title: t.title, body: t.body, shared: t.owner_id === null,
  }));
  const name = r.learner?.full_name ?? r.learner?.email ?? "Learner";

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <Link href="/tutor/speaking" className="text-sm text-stone-600 hover:text-orange-700">← All speaking tasks</Link>
        <h1 className="mt-2 font-display text-3xl font-bold text-navy-900">{name}</h1>
        <p className="text-sm text-stone-600">
          {r.course?.title} · <span className="hindi">{r.lesson?.title}</span> · <LocalTime iso={r.created_at} />
        </p>
      </div>
      <Flash error={error} />

      <section className="card">
        <h2 className="font-display text-xl font-bold text-navy-900">Recording</h2>
        {signed?.signedUrl ? (
          <audio src={signed.signedUrl} controls className="mt-3 w-full" />
        ) : (
          <p className="mt-3 text-sm text-red-700">The recording could not be loaded. Ask the learner to record it again.</p>
        )}
        {r.learner_note && <p className="hindi mt-3 rounded-lg bg-stone-50 p-3 text-sm text-stone-800">Learner&apos;s note: {r.learner_note}</p>}
      </section>

      <form action={reviewSpeaking} className="card space-y-6">
        <input type="hidden" name="id" value={r.id} />
        <div>
          <h2 className="font-display text-xl font-bold text-navy-900">Rubric</h2>
          <p className="text-sm text-stone-600">Score each criterion from 1 (needs work) to 5 (excellent).</p>
        </div>
        {RUBRIC.map((c) => (
          <fieldset key={c.key}>
            <legend className="text-sm font-semibold text-stone-900">{c.label} <span className="font-normal text-stone-600">· {c.hint}</span></legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {SCALE.map((s) => (
                <label key={s.value} className="cursor-pointer">
                  <input type="radio" name={`score_${c.key}`} value={s.value} required defaultChecked={r.rubric?.[c.key] === s.value} className="peer sr-only" />
                  <span className="block rounded-lg bg-white px-3 py-2 text-center text-sm ring-1 ring-stone-300 transition peer-checked:bg-navy-900 peer-checked:text-orange-300 peer-checked:ring-navy-900 peer-focus-visible:ring-2 peer-focus-visible:ring-orange-600 hover:bg-orange-50">
                    <span className="block font-bold">{s.value}</span>
                    <span className="block text-xs">{s.label}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}

        <div className="space-y-3">
          <TemplatePicker templates={templates} learnerName={name} targetId="feedback-body" />
          <div>
            <label htmlFor="feedback-body" className="label">Written feedback</label>
            <textarea id="feedback-body" name="feedback" rows={5} maxLength={4000} defaultValue={r.feedback ?? ""} className="input hindi" placeholder="What went well, what to fix first, what to practise next" />
          </div>
        </div>
        <SubmitButton pendingText="Sending…">{r.status === "reviewed" ? "Update feedback" : "Send feedback to learner"}</SubmitButton>
      </form>
    </div>
  );
}

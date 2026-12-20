import { createClient } from "@/lib/supabase/server";
import { LocalTime } from "@/components/LocalTime";
import { SubmitButton } from "@/components/SubmitButton";
import { AutoRefresh } from "@/components/AutoRefresh";
import { TemplatePicker, type ReplyTemplate } from "@/components/TemplatePicker";
import { sendSupportMessage } from "@/app/learn/actions";
import type { LessonMessage, Profile } from "@/lib/types";

const roleLabel = { learner: "Learner", tutor: "Tutor", admin: "Tutor" } as const;

/**
 * A private chat between one learner and the tutors of a course, for one lesson (or the whole course).
 * Row level security decides who can read it: the learner, admins and tutors who teach the course.
 */
export async function SupportThread({
  courseId,
  lessonId,
  learnerId,
  viewer,
  redirectTo,
  prefill,
  heading = "Ask your tutor",
  intro,
  learnerName,
}: {
  courseId: string;
  lessonId: string | null;
  learnerId: string;
  viewer: Profile;
  redirectTo: string;
  prefill?: string;
  heading?: string;
  intro?: string;
  learnerName?: string;
}) {
  const supabase = await createClient();
  let query = supabase
    .from("lesson_messages")
    .select("*")
    .eq("course_id", courseId)
    .eq("learner_id", learnerId)
    .order("created_at", { ascending: true })
    .limit(200);
  query = lessonId ? query.eq("lesson_id", lessonId) : query.is("lesson_id", null);
  const { data } = await query;
  const messages = (data ?? []) as LessonMessage[];
  const asLearner = viewer.id === learnerId;
  const isStaffReply = !asLearner && viewer.role !== "learner";
  let templates: ReplyTemplate[] = [];
  if (isStaffReply) {
    const { data: tpl } = await supabase.from("reply_templates").select("id, title, body, owner_id").order("title");
    templates = ((tpl ?? []) as { id: string; title: string; body: string; owner_id: string | null }[]).map((t) => ({
      id: t.id, title: t.title, body: t.body, shared: t.owner_id === null,
    }));
  }

  return (
    <section id="support" aria-labelledby="support-heading" className="scroll-mt-24">
      <AutoRefresh />
      <h2 id="support-heading" className="font-display text-2xl font-bold text-navy-900">{heading}</h2>
      <p className="mt-1 text-sm text-stone-600">
        {intro ??
          (asLearner
            ? "This chat is private between you and your tutor. Ask a question, share an answer or paste a link to a recording. Replies appear here."
            : "Private thread with this learner. Your reply appears for them straight away.")}
      </p>

      <div className="mt-4 rounded-2xl border border-stone-200 bg-stone-50 p-4">
        {messages.length === 0 ? (
          <p className="py-6 text-center text-sm text-stone-600">
            No messages yet. {asLearner ? "Start the conversation below." : "Write the first message below."}
          </p>
        ) : (
          <ul className="space-y-3" aria-live="polite">
            {messages.map((m) => {
              const mine = m.author_id === viewer.id;
              return (
                <li key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${
                      mine ? "bg-navy-900 text-white" : "bg-white text-stone-900 ring-1 ring-stone-200"
                    }`}
                  >
                    <p className={`text-xs font-semibold ${mine ? "text-orange-300" : "text-orange-800"}`}>
                      {mine ? "You" : (m.author_name ?? roleLabel[m.author_role])}
                      <span className={`ml-2 font-normal ${mine ? "text-navy-200" : "text-stone-500"}`}>
                        {roleLabel[m.author_role]} · <LocalTime iso={m.created_at} />
                      </span>
                    </p>
                    <p className="hindi mt-1 whitespace-pre-wrap break-words text-base leading-7">{m.body}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <form action={sendSupportMessage} className="mt-3 space-y-3">
        <input type="hidden" name="course_id" value={courseId} />
        <input type="hidden" name="lesson_id" value={lessonId ?? ""} />
        <input type="hidden" name="learner_id" value={learnerId} />
        <input type="hidden" name="redirect_to" value={redirectTo} />
        {isStaffReply && <TemplatePicker templates={templates} learnerName={learnerName} targetId="support-body" />}
        <label htmlFor="support-body" className="label">Your message</label>
        <textarea
          id="support-body"
          name="body"
          required
          rows={3}
          maxLength={4000}
          defaultValue={prefill}
          className="input hindi"
          placeholder={asLearner ? "Type your question or answer, in English or Hindi" : "Write your reply"}
        />
        <div className="flex flex-wrap gap-2">
          <SubmitButton pendingText="Sending…">Send message</SubmitButton>
          {isStaffReply && (
            <SubmitButton name="resolve" value="1" className="btn-secondary" pendingText="Sending…">Send and mark resolved</SubmitButton>
          )}
        </div>
      </form>
    </section>
  );
}

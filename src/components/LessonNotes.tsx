"use client";

import { useEffect, useRef, useState } from "react";
import { saveNote } from "@/app/learn/actions";

/** Private notes for a lesson. Saves by itself a moment after you stop typing. */
export function LessonNotes({ lessonId, initial }: { lessonId: string; initial: string }) {
  const [text, setText] = useState(initial);
  const [status, setStatus] = useState<"saved" | "saving" | "error">("saved");
  const last = useRef(initial);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (text === last.current) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      setStatus("saving");
      const res = await saveNote(lessonId, text).catch(() => ({ ok: false }));
      if (res.ok) last.current = text;
      setStatus(res.ok ? "saved" : "error");
    }, 900);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [text, lessonId]);

  return (
    <section aria-labelledby="notes-heading" className="card">
      <div className="flex items-center justify-between gap-3">
        <h2 id="notes-heading" className="font-display text-xl font-bold text-navy-900">My notes</h2>
        <p role="status" className={`text-xs ${status === "error" ? "text-red-700" : "text-stone-600"}`}>
          {status === "saving" ? "Saving…" : status === "error" ? "Not saved. Check your connection." : text === last.current ? "Saved" : "Typing…"}
        </p>
      </div>
      <p className="mt-1 text-sm text-stone-600">Only you can see these notes.</p>
      <label htmlFor="lesson-notes" className="sr-only">Your notes for this lesson</label>
      <textarea
        id="lesson-notes"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={5}
        maxLength={20000}
        className="input hindi mt-3"
        placeholder="Words to remember, questions for class, how you will practise…"
      />
    </section>
  );
}

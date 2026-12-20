import { SubmitButton } from "./SubmitButton";
import type { Lesson } from "@/lib/types";

export function LessonFields({ lesson }: { lesson?: Lesson }) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <div className="sm:col-span-2">
        <label className="label">Title</label>
        <input name="title" required defaultValue={lesson?.title} maxLength={200} className="input" />
      </div>
      <div>
        <label className="label">Type</label>
        <select name="kind" defaultValue={lesson?.kind ?? "reading"} className="input">
          <option value="reading">Reading</option>
          <option value="video">Video</option>
          <option value="quiz">Quiz</option>
          <option value="speaking">Speaking task</option>
        </select>
      </div>
      <div className="sm:col-span-3">
        <label className="label">Module (optional, lessons with the same module are grouped on the course page)</label>
        <input name="module" defaultValue={lesson?.module ?? ""} maxLength={120} className="input" placeholder="Module 1 · Formal register" />
      </div>
      <div className="sm:col-span-3">
        <label className="label">Content (Devanagari is supported). Use ## for headings, | tables |, &gt; for callouts and **bold**</label>
        <textarea name="content" rows={10} defaultValue={lesson?.content ?? ""} className="input hindi" />
      </div>
      <div className="sm:col-span-2">
        <label className="label">Video link (YouTube, Vimeo or an .mp4 file)</label>
        <input name="video_url" type="url" defaultValue={lesson?.video_url ?? ""} className="input" placeholder="https://www.youtube.com/watch?v=…" />
      </div>
      <div>
        <label className="label">Duration (minutes)</label>
        <input name="duration_min" type="number" min={0} defaultValue={lesson?.duration_min ?? ""} className="input" />
      </div>
      <div className="sm:col-span-3">
        <label className="label">Audio link (an .mp3 file or any audio URL, optional)</label>
        <input name="audio_url" type="url" defaultValue={lesson?.audio_url ?? ""} className="input" placeholder="https://…/lesson.mp3" />
      </div>
      <div className="sm:col-span-3">
        <label className="label">Transcript (optional, shown under the lesson)</label>
        <textarea name="transcript" rows={4} defaultValue={lesson?.transcript ?? ""} className="input hindi" />
      </div>
      <div className="sm:col-span-3">
        <label className="label">Downloads and links (one per line: Title | https://link)</label>
        <textarea
          name="resources"
          rows={3}
          defaultValue={(lesson?.resources ?? []).map((r) => `${r.title} | ${r.url}`).join("\n")}
          className="input"
          placeholder="Vocabulary sheet (PDF) | https://…"
        />
      </div>
      <label className="flex items-center gap-2 text-sm text-stone-800 sm:col-span-3">
        <input type="checkbox" name="is_preview" defaultChecked={lesson?.is_preview} className="h-4 w-4 accent-orange-600" />
        Free preview (visible to everyone, even without enrolling)
      </label>
    </div>
  );
}

export function SaveButton({ children = "Save" }: { children?: React.ReactNode }) {
  return <SubmitButton>{children}</SubmitButton>;
}

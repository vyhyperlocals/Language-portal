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
        <label className="label">Content (Devanagari is supported)</label>
        <textarea name="content" rows={6} defaultValue={lesson?.content ?? ""} className="input hindi" />
      </div>
      <div className="sm:col-span-2">
        <label className="label">Video embed URL (optional)</label>
        <input name="video_url" type="url" defaultValue={lesson?.video_url ?? ""} className="input" placeholder="https://…/iframe" />
      </div>
      <div>
        <label className="label">Duration (minutes)</label>
        <input name="duration_min" type="number" min={0} defaultValue={lesson?.duration_min ?? ""} className="input" />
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

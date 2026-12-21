"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { uploadMedia, type MediaKind } from "@/components/UrlUpload";

const kindOf = (f: File): MediaKind =>
  f.type.startsWith("video/") ? "video" : f.type.startsWith("audio/") ? "audio" : f.type.startsWith("image/") ? "image" : "doc";

/** Upload one or many files into the media library. */
export function MediaLibraryUpload() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<{ name: string; ok: boolean; text: string }[]>([]);

  const pick = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    setLog([]);
    const out: typeof log = [];
    for (const f of Array.from(files)) {
      const res = await uploadMedia(f, kindOf(f));
      out.push({ name: f.name, ok: Boolean(res.url), text: res.url ? "Uploaded" : (res.error ?? "Failed") });
      setLog([...out]);
    }
    setBusy(false);
    router.refresh();
  };

  return (
    <div className="card">
      <label className={`btn-primary cursor-pointer ${busy ? "pointer-events-none opacity-60" : ""}`}>
        {busy ? "Uploading…" : "Upload files"}
        <input type="file" multiple className="sr-only" disabled={busy} onChange={(e) => { void pick(e.target.files); e.target.value = ""; }}
          accept="video/mp4,video/webm,audio/*,image/*,application/pdf" />
      </label>
      <p className="mt-2 text-xs text-stone-600">Video (MP4, WebM), audio, images and PDFs, up to 50 MB each. Copy a file&apos;s link and paste it into a lesson, or use the Upload button inside the lesson form.</p>
      {log.length > 0 && (
        <ul className="mt-3 space-y-1 text-sm" aria-live="polite">
          {log.map((l, i) => (
            <li key={i} className={l.ok ? "text-green-800" : "text-red-700"}>{l.name}: {l.text}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

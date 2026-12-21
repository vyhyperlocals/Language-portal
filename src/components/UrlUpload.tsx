"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const MAX = 50 * 1024 * 1024;
const BUCKET = "course-media";

export type MediaKind = "video" | "audio" | "image" | "doc";
const ACCEPT: Record<MediaKind, string> = {
  video: "video/mp4,video/webm",
  audio: "audio/mpeg,audio/mp4,audio/wav,audio/webm,audio/ogg,audio/aac,audio/x-m4a,.mp3,.m4a,.wav",
  image: "image/jpeg,image/png,image/webp,image/gif",
  doc: "application/pdf,image/jpeg,image/png,audio/mpeg,video/mp4",
};

/** Uploads one file to the public media bucket. Returns its public link. Admins only (the database enforces it). */
export async function uploadMedia(file: File, kind: MediaKind): Promise<{ url?: string; error?: string }> {
  if (file.size > MAX) return { error: "That file is larger than 50 MB. For long videos, upload to YouTube or Vimeo (unlisted) and paste the link instead." };
  const ext = (file.name.split(".").pop() ?? "bin").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5) || "bin";
  const base = file.name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "file";
  const path = `${kind}/${new Date().getFullYear()}/${crypto.randomUUID().slice(0, 8)}-${base}.${ext}`;
  const supabase = createClient();
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type || undefined, upsert: false });
  if (error) return { error: /mime|type/i.test(error.message) ? "That file type is not allowed here." : "The upload failed. Check your connection and try again." };
  return { url: supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl };
}

/** A web-address field with an "Upload a file" button beside it. */
export function UrlUpload({
  name,
  kind,
  label,
  defaultValue,
  placeholder,
  className = "",
}: {
  name: string;
  kind: MediaKind;
  label: string;
  defaultValue?: string | null;
  placeholder?: string;
  className?: string;
}) {
  const input = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const id = `url-${name}`;

  const pick = async (f: File | undefined) => {
    if (!f) return;
    setBusy(true);
    setMsg(null);
    const res = await uploadMedia(f, kind);
    setBusy(false);
    if (res.url && input.current) {
      input.current.value = res.url;
      setMsg({ ok: true, text: "Uploaded. Save the form to keep it." });
    } else setMsg({ ok: false, text: res.error ?? "Upload failed" });
  };

  return (
    <div className={className}>
      <label htmlFor={id} className="label">{label}</label>
      <div className="flex gap-2">
        <input ref={input} id={id} name={name} type="url" defaultValue={defaultValue ?? ""} className="input" placeholder={placeholder} />
        <label className={`btn-secondary shrink-0 cursor-pointer ${busy ? "pointer-events-none opacity-60" : ""}`}>
          {busy ? "Uploading…" : "Upload file"}
          <input type="file" accept={ACCEPT[kind]} className="sr-only" disabled={busy} onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
      </div>
      {msg && <p role={msg.ok ? "status" : "alert"} className={`mt-1 text-xs ${msg.ok ? "text-green-800" : "text-red-700"}`}>{msg.text}</p>}
    </div>
  );
}

/** Uploads a download (PDF and more) and adds it as a new "Title | link" line to the resources box. */
export function ResourceUpload({ textareaName }: { textareaName: string }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const pick = async (f: File | undefined) => {
    if (!f) return;
    setBusy(true);
    setMsg(null);
    const res = await uploadMedia(f, "doc");
    setBusy(false);
    const box = document.querySelector<HTMLTextAreaElement>(`textarea[name="${textareaName}"]`);
    if (res.url && box) {
      const title = f.name.replace(/\.[^.]+$/, "").replace(/[|]/g, " ").slice(0, 80);
      box.value = `${box.value.trimEnd()}${box.value.trim() ? "\n" : ""}${title} | ${res.url}`;
      setMsg({ ok: true, text: `Added “${title}”. Save the form to keep it.` });
    } else setMsg({ ok: false, text: res.error ?? "Upload failed" });
  };

  return (
    <div className="mt-2">
      <label className={`btn-secondary cursor-pointer ${busy ? "pointer-events-none opacity-60" : ""}`}>
        {busy ? "Uploading…" : "Upload a file and add it here"}
        <input type="file" accept={ACCEPT.doc} className="sr-only" disabled={busy} onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ""; }} />
      </label>
      {msg && <p role={msg.ok ? "status" : "alert"} className={`mt-1 text-xs ${msg.ok ? "text-green-800" : "text-red-700"}`}>{msg.text}</p>}
    </div>
  );
}

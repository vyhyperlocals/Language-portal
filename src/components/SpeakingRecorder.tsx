"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { createSpeakingSubmission } from "@/app/learn/actions";

const MAX_SECONDS = 300;
const MAX_BYTES = 15 * 1024 * 1024;
const ALLOWED = ["audio/webm", "audio/ogg", "audio/mp4", "audio/mpeg", "audio/wav", "audio/aac", "audio/x-m4a"];
const EXT: Record<string, string> = { "audio/webm": "webm", "audio/ogg": "ogg", "audio/mp4": "m4a", "audio/mpeg": "mp3", "audio/wav": "wav", "audio/aac": "aac", "audio/x-m4a": "m4a" };

type Phase = "idle" | "recording" | "recorded" | "uploading";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** Record your answer in the browser (or choose an audio file) and send it to your tutor. */
export function SpeakingRecorder({ lessonId, courseId, learnerId }: { lessonId: string; courseId: string; learnerId: string }) {
  const router = useRouter();
  const [supported, setSupported] = useState<boolean | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [seconds, setSeconds] = useState(0);
  const [url, setUrl] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const chunks = useRef<BlobPart[]>([]);
  const blob = useRef<Blob | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const duration = useRef<number | null>(null);

  useEffect(() => {
    setSupported(typeof MediaRecorder !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia));
    return () => {
      if (timer.current) clearInterval(timer.current);
      stream.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  const setAudio = (b: Blob, secs: number | null) => {
    blob.current = b;
    duration.current = secs;
    setUrl(URL.createObjectURL(b));
    setPhase("recorded");
  };

  const start = async () => {
    setError(null);
    setSent(false);
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.current = s;
      const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"].find((m) => MediaRecorder.isTypeSupported(m));
      const rec = new MediaRecorder(s, mime ? { mimeType: mime } : undefined);
      chunks.current = [];
      rec.ondataavailable = (e) => { if (e.data.size) chunks.current.push(e.data); };
      rec.onstop = () => {
        s.getTracks().forEach((t) => t.stop());
        if (timer.current) clearInterval(timer.current);
        const type = rec.mimeType || mime || "audio/webm";
        setAudio(new Blob(chunks.current, { type }), Math.max(1, Math.round((Date.now() - startedAt) / 1000)));
      };
      const startedAt = Date.now();
      rec.start();
      recorder.current = rec;
      setSeconds(0);
      setPhase("recording");
      timer.current = setInterval(() => {
        const t = Math.round((Date.now() - startedAt) / 1000);
        setSeconds(t);
        if (t >= MAX_SECONDS) rec.stop();
      }, 500);
    } catch {
      setError("We could not use your microphone. Allow microphone access in your browser, or choose an audio file instead.");
    }
  };

  const stop = () => recorder.current?.state === "recording" && recorder.current.stop();

  const reset = () => {
    blob.current = null;
    duration.current = null;
    setUrl(null);
    setPhase("idle");
    setSeconds(0);
  };

  const pickFile = (f: File | undefined) => {
    if (!f) return;
    setError(null);
    const base = f.type.split(";")[0];
    if (!ALLOWED.includes(base)) return setError("Please choose an audio file (MP3, M4A, WAV, WebM or OGG).");
    if (f.size > MAX_BYTES) return setError("That file is larger than 15 MB. Please record a shorter answer.");
    setAudio(f, null);
  };

  const send = async () => {
    const b = blob.current;
    if (!b) return;
    const base = b.type.split(";")[0] || "audio/webm";
    if (!ALLOWED.includes(base)) return setError("This audio format is not supported. Please record again.");
    if (b.size > MAX_BYTES) return setError("The recording is larger than 15 MB. Please record a shorter answer.");
    setPhase("uploading");
    setError(null);
    const path = `${learnerId}/${lessonId}/${crypto.randomUUID()}.${EXT[base] ?? "webm"}`;
    const { error: upErr } = await createClient().storage.from("speaking").upload(path, b, { contentType: base, upsert: false });
    if (upErr) {
      setPhase("recorded");
      return setError("The upload failed. Check your connection and try again.");
    }
    const res = await createSpeakingSubmission({ courseId, lessonId, path, mime: base, durationSec: duration.current, note });
    if (!res.ok) {
      await createClient().storage.from("speaking").remove([path]);
      setPhase("recorded");
      return setError(res.error ?? "Your recording could not be saved. Please try again.");
    }
    reset();
    setNote("");
    setSent(true);
    router.refresh();
  };

  return (
    <div className="rounded-2xl border border-orange-200 bg-orange-50/50 p-5">
      <h3 className="font-display text-lg font-bold text-navy-900">Record your answer</h3>
      <p className="mt-1 text-sm text-stone-700">Speak for up to 5 minutes. Listen back, then send it to your tutor. Only you and your tutors can hear it.</p>

      {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800 ring-1 ring-red-200">{error}</p>}
      {sent && <p role="status" className="mt-3 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800 ring-1 ring-green-200">Sent! Your tutor will listen and reply with feedback.</p>}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        {phase === "idle" && supported !== false && (
          <button type="button" onClick={start} className="btn-primary">
            <span className="mr-2 inline-block h-3 w-3 rounded-full bg-red-500" aria-hidden="true" /> Start recording
          </button>
        )}
        {phase === "recording" && (
          <>
            <button type="button" onClick={stop} className="btn-primary">Stop</button>
            <p role="status" aria-live="off" className="flex items-center gap-2 font-mono text-lg text-navy-900">
              <span className="h-3 w-3 animate-pulse rounded-full bg-red-600" aria-hidden="true" />
              {clock(seconds)} <span className="text-xs text-stone-500">of {clock(MAX_SECONDS)}</span>
            </p>
          </>
        )}
        {phase === "idle" && (
          <label className="btn-secondary cursor-pointer">
            Choose an audio file
            <input type="file" accept="audio/*" className="sr-only" onChange={(e) => pickFile(e.target.files?.[0])} />
          </label>
        )}
      </div>
      {supported === false && phase === "idle" && (
        <p className="mt-3 text-sm text-stone-700">Your browser cannot record here. You can still choose an audio file you recorded on your phone.</p>
      )}

      {url && (phase === "recorded" || phase === "uploading") && (
        <div className="mt-4 space-y-3">
          <audio src={url} controls className="w-full" />
          <label htmlFor="speaking-note" className="label">A note for your tutor (optional)</label>
          <textarea id="speaking-note" value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={1000} className="input hindi" />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={send} disabled={phase === "uploading"} className="btn-primary">
              {phase === "uploading" ? "Sending…" : "Send to my tutor"}
            </button>
            <button type="button" onClick={reset} disabled={phase === "uploading"} className="btn-secondary">Record again</button>
          </div>
        </div>
      )}
    </div>
  );
}

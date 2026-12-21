"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { submitLead, type LeadState } from "@/app/(site)/demo/actions";
import { SubmitButton } from "./SubmitButton";
import { SEGMENTS } from "@/config/site";

const initial: LeadState = { ok: false, message: "" };

export function DemoForm({ interest, kind = "demo", segment }: { interest?: string; kind?: "demo" | "enroll"; segment?: string }) {
  const [state, action] = useActionState(submitLead, initial);
  const form = useRef<HTMLFormElement | null>(null);

  // Fill the hidden "where did you come from" fields from this browser's own memory.
  useEffect(() => {
    const f = form.current;
    if (!f) return;
    try {
      const first = JSON.parse(window.localStorage.getItem("hu_first") ?? "{}") as Record<string, string>;
      const set = (name: string, v: string | undefined) => {
        const el = f.elements.namedItem(name) as HTMLInputElement | null;
        if (el && v) el.value = v;
      };
      set("source_page", window.sessionStorage.getItem("hu_last") ?? "");
      set("landing_page", first.landing);
      set("referrer", first.referrer);
      set("utm_source", first.utm_source);
      set("utm_medium", first.utm_medium);
      set("utm_campaign", first.utm_campaign);
    } catch {
      /* storage blocked */
    }
  }, [state]);

  if (state.ok) {
    return (
      <div role="status" className="card border-green-200 bg-green-50 text-green-900">
        <p className="text-lg font-semibold">{state.message}</p>
      </div>
    );
  }

  return (
    <form ref={form} action={action} className="card space-y-4">
      <input type="hidden" name="kind" value={kind} />
      {["source_page", "landing_page", "referrer", "utm_source", "utm_medium", "utm_campaign"].map((n) => (
        <input key={n} type="hidden" name={n} />
      ))}
      {state.message && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800 ring-1 ring-red-200">
          {state.message}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="full_name" className="label">Full name</label>
          <input id="full_name" name="full_name" required maxLength={200} className="input" autoComplete="name" />
        </div>
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" name="email" type="email" required maxLength={320} className="input" autoComplete="email" />
        </div>
        <div>
          <label htmlFor="whatsapp" className="label">WhatsApp number (optional)</label>
          <input id="whatsapp" name="whatsapp" maxLength={40} className="input" autoComplete="tel" placeholder="+91 …" />
        </div>
        <div>
          <label htmlFor="country" className="label">Country</label>
          <input id="country" name="country" maxLength={80} className="input" autoComplete="country-name" />
        </div>
      </div>
      <div>
        <label htmlFor="segment" className="label">I am a</label>
        <select id="segment" name="segment" className="input" defaultValue={segment ?? ""}>
          <option value="">Select…</option>
          {SEGMENTS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="interest" className="label">Course or tutor of interest (optional)</label>
        <input id="interest" name="interest" maxLength={200} defaultValue={interest} className="input" />
      </div>
      <div>
        <label htmlFor="message" className="label">What would you like to achieve with Hindi?</label>
        <textarea id="message" name="message" rows={4} maxLength={2000} className="input" />
      </div>
      {/* Honeypot field, hidden from people */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <SubmitButton pendingText="Sending…" className="btn-primary w-full sm:w-auto">
        Request my free demo class
      </SubmitButton>
      <p className="text-xs text-stone-500">
        We use your details only to contact you about classes. See our{" "}
        <Link href="/privacy" className="underline hover:text-stone-900">Privacy Policy</Link>.
      </p>
    </form>
  );
}

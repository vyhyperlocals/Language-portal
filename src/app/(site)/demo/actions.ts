"use server";

import { createPublicClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { optional, str } from "@/lib/format";

export interface LeadState {
  ok: boolean;
  message: string;
}

// Where the visitor came from: short, plain text only (a path or a host name), never anything long or odd.
const pathOnly = (v: string | null) => (v && /^\/[\w\-./]{0,150}$/.test(v) ? v : null);
const hostOnly = (v: string | null) => (v && /^[a-z0-9.-]{1,120}$/i.test(v) ? v.toLowerCase() : null);
const tag = (v: string | null) => (v && /^[\w\-. +]{1,100}$/.test(v) ? v : null);

export async function submitLead(_prev: LeadState, formData: FormData): Promise<LeadState> {
  // Honeypot: real people never fill this hidden field.
  if (str(formData, "website") !== "") return { ok: true, message: "Thank you! We will be in touch soon." };

  const full_name = str(formData, "full_name");
  const email = str(formData, "email");
  if (!full_name || !email.includes("@")) {
    return { ok: false, message: "Please enter your name and a valid email address." };
  }
  if (!isSupabaseConfigured) {
    return { ok: false, message: "This form is not connected yet. Please try again later." };
  }

  const { error } = await createPublicClient()
    .from("leads")
    .insert({
      kind: str(formData, "kind") === "enroll" ? "enroll" : "demo",
      full_name,
      email,
      whatsapp: optional(formData, "whatsapp"),
      segment: optional(formData, "segment"),
      country: optional(formData, "country"),
      interest: optional(formData, "interest"),
      message: optional(formData, "message"),
      source_page: pathOnly(optional(formData, "source_page")),
      landing_page: pathOnly(optional(formData, "landing_page")),
      referrer: hostOnly(optional(formData, "referrer")),
      utm_source: tag(optional(formData, "utm_source")),
      utm_medium: tag(optional(formData, "utm_medium")),
      utm_campaign: tag(optional(formData, "utm_campaign")),
    });

  if (error) return { ok: false, message: "Sorry, something went wrong. Please try again." };
  return { ok: true, message: "Thank you! We will contact you shortly to schedule your free demo class." };
}

import { createPublicClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { ExpertProfile } from "@/lib/types";

/** Published expert profiles, in the order the admin set. Never throws: public pages must still render. */
export async function getPublishedExperts(limit?: number): Promise<ExpertProfile[]> {
  if (!isSupabaseConfigured) return [];
  try {
    let query = createPublicClient()
      .from("expert_profiles")
      .select("*")
      .eq("is_published", true)
      .order("position")
      .order("created_at");
    if (limit) query = query.limit(limit);
    const { data } = await query;
    return (data ?? []) as ExpertProfile[];
  } catch {
    return [];
  }
}

export async function getExpertBySlug(slug: string): Promise<ExpertProfile | null> {
  if (!isSupabaseConfigured) return null;
  try {
    const { data } = await createPublicClient()
      .from("expert_profiles")
      .select("*")
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();
    return (data as ExpertProfile | null) ?? null;
  } catch {
    return null;
  }
}

/** Published experts linked to the given tutor accounts (used to show who teaches a course). */
export async function getExpertsByProfileIds(ids: string[]): Promise<ExpertProfile[]> {
  if (!isSupabaseConfigured || ids.length === 0) return [];
  try {
    const { data } = await createPublicClient()
      .from("expert_profiles")
      .select("*")
      .eq("is_published", true)
      .in("profile_id", ids)
      .order("position");
    return (data ?? []) as ExpertProfile[];
  } catch {
    return [];
  }
}

export function initials(name: string): string {
  const parts = name.replace(/^(dr|prof|mr|mrs|ms)\.?\s+/i, "").trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? [parts[0], parts[parts.length - 1]] : parts;
  return letters.map((p) => p[0]!.toUpperCase()).join("").slice(0, 2) || "?";
}

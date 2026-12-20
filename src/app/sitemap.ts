import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { createPublicClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = site.url.replace(/\/$/, "");
  const entries: MetadataRoute.Sitemap = ["", "/diplomats", "/business", "/experts", "/courses", "/demo"].map((path) => ({
    url: `${base}${path}`,
    changeFrequency: "weekly",
    priority: path === "" ? 1 : 0.8,
  }));

  if (isSupabaseConfigured) {
    try {
      const supabase = createPublicClient();
      const [courses, experts] = await Promise.all([
        supabase.from("courses").select("slug").eq("status", "published"),
        supabase.from("expert_profiles").select("slug").eq("is_published", true),
      ]);
      for (const c of courses.data ?? []) entries.push({ url: `${base}/courses/${c.slug}`, changeFrequency: "weekly", priority: 0.7 });
      for (const e of experts.data ?? []) entries.push({ url: `${base}/experts/${e.slug}`, changeFrequency: "weekly", priority: 0.7 });
    } catch {
      // The static pages are still listed.
    }
  }
  return entries;
}

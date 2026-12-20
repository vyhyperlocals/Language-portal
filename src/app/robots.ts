import type { MetadataRoute } from "next";
import { site } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  const base = site.url.replace(/\/$/, "");
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/learn", "/tutor", "/dashboard", "/login", "/auth"] }],
    sitemap: `${base}/sitemap.xml`,
  };
}

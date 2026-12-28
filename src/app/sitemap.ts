import type { MetadataRoute } from "next";
import { combos } from "@/lib/catalog";
import { policies } from "@/lib/policies";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return ["", ...combos.map((c) => `/combos/${c.slug}`), ...policies.map((p) => `/policies/${p.slug}`)].map((u) => ({ url: base + u }));
}

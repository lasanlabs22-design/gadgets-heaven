import type { MetadataRoute } from "next";
import { combos } from "@/lib/catalog";
import { policies } from "@/lib/policies";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", ...combos.map((c) => `/combos/${c.slug}`), ...policies.map((p) => `/policies/${p.slug}`)].map((u) => ({ url: siteUrl + u }));
}

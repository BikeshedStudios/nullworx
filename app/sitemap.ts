import type { MetadataRoute } from "next";
import { INDEXABLE_PATHS } from "@/lib/discovery/commerce";
import { absoluteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  // Omit lastModified unless a reliable per-page content date is available.
  return INDEXABLE_PATHS.map(path => ({ url: absoluteUrl(path) }));
}

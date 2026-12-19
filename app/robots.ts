import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/lab/", "/kits/signature-hero", "/media/", "/tools/"],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}

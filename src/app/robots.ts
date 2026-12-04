import type { MetadataRoute } from "next";
import { absoluteUrl, site } from "@/config/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Raw game builds are only meant to load inside the player on each
      // game's page; the page itself is what should be indexed.
      disallow: ["/play/"],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
    host: site.siteUrl,
  };
}

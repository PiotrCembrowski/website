import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/config/site";
import { visibleGames } from "@/lib/games";

export const dynamic = "force-static";

/** Built from the routes and the catalog. Demo games are never listed. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/games"), changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/about"), changeFrequency: "monthly", priority: 0.5 },
    { url: absoluteUrl("/contact"), changeFrequency: "yearly", priority: 0.4 },
  ];
  const games: MetadataRoute.Sitemap = visibleGames()
    .filter((g) => !g.demo)
    .map((g) => ({
      url: absoluteUrl(`/games/${g.slug}`),
      ...(g.releaseDate ? { lastModified: g.releaseDate } : {}),
      changeFrequency: "monthly",
      priority: 0.8,
    }));
  return [...pages, ...games];
}

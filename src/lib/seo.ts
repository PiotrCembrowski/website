import type { Metadata } from "next";
import { absoluteUrl, configuredSocials, site } from "@/config/site";
import type { Game } from "@/data/games";
import { metaDescription } from "@/lib/games";

interface OgImage {
  url: string;
  width?: number;
  height?: number;
  alt: string;
}

const defaultOgImage: OgImage = {
  url: site.ogImage.src,
  width: site.ogImage.width,
  height: site.ogImage.height,
  alt: site.ogImage.alt,
};

/**
 * Per-route metadata: unique title (via the root template), description,
 * canonical, Open Graph and Twitter card. Relative URLs resolve against
 * `metadataBase` (set from site.siteUrl in the root layout).
 */
export function buildMetadata({
  title,
  description,
  path,
  image,
  type = "website",
  absoluteTitle = false,
  noindex = false,
}: {
  title: string;
  description: string;
  /** Route path, e.g. "/games/tower-defense". Canonical = siteUrl + path. */
  path: string;
  image?: OgImage;
  type?: "website" | "article";
  /** Use `title` as-is instead of the "%s — Original Bedroom Rockers" template. */
  absoluteTitle?: boolean;
  noindex?: boolean;
}): Metadata {
  const desc = metaDescription(description);
  const img = image ?? defaultOgImage;
  const fullTitle = absoluteTitle ? title : `${title} — ${site.name}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description: desc,
    alternates: { canonical: path },
    openGraph: {
      type,
      siteName: site.name,
      locale: "en_GB",
      url: path,
      title: fullTitle,
      description: desc,
      images: [img],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: desc,
      images: [{ url: img.url, alt: img.alt }],
    },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

/** Social preview image for a game: ogImage → PNG/JPG cover → site default. */
export function gameOgImage(game: Game): OgImage {
  if (game.ogImage) return { url: game.ogImage, width: 1200, height: 630, alt: `${game.title} — ${site.name}` };
  if (game.cover && /\.(png|jpe?g)$/i.test(game.cover.src)) {
    return { url: game.cover.src, width: game.cover.width, height: game.cover.height, alt: game.cover.alt };
  }
  return defaultOgImage;
}

// ---------------------------------------------------------------------------
// JSON-LD (only facts we actually have)
// ---------------------------------------------------------------------------

type JsonLd = Record<string, unknown>;

export function organizationJsonLd(): JsonLd {
  const sameAs = configuredSocials().map((s) => s.url);
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${site.siteUrl}/#organization`,
    name: site.name,
    url: site.siteUrl,
    description: site.slogan,
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function websiteJsonLd(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${site.siteUrl}/#website`,
    name: site.name,
    url: site.siteUrl,
    description: site.slogan,
    inLanguage: "en",
    publisher: { "@id": `${site.siteUrl}/#organization` },
  };
}

export function videoGameJsonLd(game: Game): JsonLd {
  const url = absoluteUrl(`/games/${game.slug}`);
  const image = gameOgImage(game);
  return {
    "@context": "https://schema.org",
    "@type": "VideoGame",
    name: game.title,
    description: metaDescription(game.description, 300),
    genre: game.genre,
    gamePlatform: "Web browser",
    url,
    image: absoluteUrl(image.url),
    ...(game.releaseDate ? { datePublished: game.releaseDate } : {}),
    ...(game.screenshots?.length ? { screenshot: game.screenshots.map((s) => absoluteUrl(s.src)) } : {}),
    publisher: { "@type": "Organization", name: site.name, url: site.siteUrl },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/** Serialize for a <script type="application/ld+json">, safe against `</script>`. */
export function serializeJsonLd(data: JsonLd | JsonLd[]): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

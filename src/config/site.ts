/**
 * Site-wide configuration. Everything here is a fact about the studio that the
 * site displays or derives URLs from. Unknown facts stay `null` (or a clearly
 * marked placeholder) with a `TODO(owner)` comment: they are never invented.
 *
 * Values read from `process.env` are resolved at BUILD time (static export).
 * `NEXT_PUBLIC_*` values are inlined into client bundles; the rest are only
 * available to server components and build scripts.
 */

/** Production domain. SITE_URL overrides it (e.g. for a staging deploy). */
export const DEFAULT_SITE_URL = "https://www.originalbedroomrocker.space";

function normalizeUrl(url: string): string {
  return url.replace(/\/+$/, "");
}

const siteUrl = normalizeUrl(process.env.SITE_URL || DEFAULT_SITE_URL);

function envFlag(value: string | undefined): boolean {
  return value === "true" || value === "1";
}

function envString(value: string | undefined): string | null {
  const v = value?.trim();
  return v ? v : null;
}

export type SocialKey = "youtube" | "tiktok" | "instagram" | "discord";

export const site = {
  name: "Original Bedroom Rockers",
  shortName: "OBR",
  slogan: "Independent minds. Original games. No rules but fun.",
  /** Slogan split for the footer, where the last part is highlighted. */
  sloganParts: ["Independent minds.", "Original games.", "No rules but fun."] as const,
  headline: "Small rooms. Big worlds.",
  tagline: "Independent game makers. Original ideas. Games built to be played.",
  locale: "en",
  siteUrl,

  /**
   * Origin that serves the raw game builds under `/play/<slug>/`.
   * Empty string = same origin as the site (the default). To move builds to a
   * separate host later (e.g. `https://play.example.com`), set
   * NEXT_PUBLIC_PLAY_ORIGIN. The player HEAD-checks builds before loading
   * them, so that host must then send CORS headers allowing this site's origin.
   */
  playOrigin: normalizeUrl(process.env.NEXT_PUBLIC_PLAY_ORIGIN ?? ""),

  /**
   * Social profiles. `null` = not set → the link is not rendered anywhere.
   * TODO(owner): add real profile URLs when they exist.
   */
  socials: {
    youtube: null,
    tiktok: null,
    instagram: null,
    discord: null,
  } satisfies Record<SocialKey, string | null> as Record<SocialKey, string | null>,

  /**
   * Business contact addresses. `null` → the contact page shows "coming soon".
   * TODO(owner): add real addresses (e.g. a general, a publishing and a press
   * inbox). Do not add personal addresses without consent.
   */
  contact: {
    general: null as string | null,
    business: null as string | null,
    press: null as string | null,
  },

  /**
   * Form endpoints (e.g. Formspree). Unset → the form renders disabled with a
   * "coming soon" note.
   * TODO(owner): a privacy policy page must exist BEFORE these are set: once an
   * endpoint is configured, visitors' personal data goes to a third party.
   */
  endpoints: {
    contact: envString(process.env.NEXT_PUBLIC_CONTACT_ENDPOINT),
    newsletter: envString(process.env.NEXT_PUBLIC_NEWSLETTER_ENDPOINT),
  },

  /** Show `demo: true` games (e.g. Amp Catch). Off in production builds. */
  showDemos: envFlag(process.env.NEXT_PUBLIC_SHOW_DEMOS),

  /**
   * Legal pages. `null` → listed as "coming soon" (plain text, not a link).
   * TODO(owner): publish a privacy policy and a legal notice (imprint), then
   * add their paths here. The privacy policy should mention Vercel Web
   * Analytics (cookieless page-view analytics, see app/layout.tsx).
   */
  legal: {
    privacy: null as string | null,
    notice: null as string | null,
  },

  /** Default social preview image (1200×630 PNG in /public). */
  ogImage: { src: "/og-image.png", width: 1200, height: 630, alt: "Original Bedroom Rockers — Independent minds. Original games. No rules but fun." },
} as const;

export const nav = [
  { href: "/games", label: "Games" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

/** Absolute URL on the site's canonical origin. */
export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//.test(path)) return path;
  const p = path.startsWith("/") ? path : `/${path}`;
  return p === "/" ? site.siteUrl : `${site.siteUrl}${p}`;
}

/** URL of a raw game build, honouring the configurable play origin. */
export function playUrl(path: string): string {
  return site.playOrigin ? `${site.playOrigin}${path}` : path;
}

export const socialLabels: Record<SocialKey, string> = {
  youtube: "YouTube",
  tiktok: "TikTok",
  instagram: "Instagram",
  discord: "Discord",
};

export function configuredSocials(): { key: SocialKey; label: string; url: string }[] {
  return (Object.keys(site.socials) as SocialKey[])
    .map((key) => ({ key, label: socialLabels[key], url: site.socials[key] }))
    .filter((s): s is { key: SocialKey; label: string; url: string } => typeof s.url === "string" && s.url.length > 0);
}

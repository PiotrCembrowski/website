/**
 * Pure helpers with no catalog import, safe to use in client components
 * without pulling the whole catalog into the browser bundle.
 */
import type { GameStatus } from "@/data/games";

/** Days a released game counts as NEW. */
export const NEW_WINDOW_DAYS = 30;

export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function releaseTimestamp(releaseDate: string | undefined): number | null {
  if (!releaseDate) return null;
  const t = Date.parse(`${releaseDate}T00:00:00Z`);
  return Number.isNaN(t) ? null : t;
}

/** NEW = released, with a release date within the last 30 days (not in the future). */
export function computeIsNew(status: GameStatus, releaseDate: string | undefined, now: number = Date.now()): boolean {
  if (status !== "released") return false;
  const t = releaseTimestamp(releaseDate);
  if (t === null || t > now) return false;
  return now - t <= NEW_WINDOW_DAYS * 24 * 60 * 60 * 1000;
}

export const statusLabels: Record<GameStatus, string> = {
  released: "Released",
  "early-access": "Early access",
  "in-development": "In development",
  "coming-soon": "Coming soon",
};

export function formatDate(iso: string): string {
  const t = releaseTimestamp(iso);
  if (t === null) return iso;
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(t);
}

/** Lower-cased search haystack: title, tagline and tags. */
export function searchHaystack(game: { title: string; tagline: string; tags?: string[] }): string {
  return [game.title, game.tagline, ...(game.tags ?? [])].join(" ").toLowerCase();
}

export function matchesQuery(haystack: string, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return q.split(/\s+/).every((word) => haystack.includes(word));
}

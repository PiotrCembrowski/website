import { site } from "@/config/site";
import { games as catalog, type Game, type GameStatus } from "@/data/games";

export type { Game, GameStatus } from "@/data/games";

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

/** Games shown on the site: demos only when NEXT_PUBLIC_SHOW_DEMOS=true. */
export function visibleGames(all: readonly Game[] = catalog, showDemos = site.showDemos): Game[] {
  return all.filter((g) => showDemos || !g.demo);
}

export function getGameBySlug(slug: string): Game | undefined {
  return visibleGames().find((g) => g.slug === slug);
}

export function isPlayable(game: Game): boolean {
  return Boolean(game.player?.url);
}

function releaseTime(game: Game): number | null {
  if (!game.releaseDate) return null;
  const t = Date.parse(`${game.releaseDate}T00:00:00Z`);
  return Number.isNaN(t) ? null : t;
}

/** NEW = released, with a release date within the last 30 days (not in the future). */
export function isNew(game: Game, now: number = Date.now()): boolean {
  if (game.status !== "released") return false;
  const t = releaseTime(game);
  if (t === null || t > now) return false;
  return now - t <= NEW_WINDOW_DAYS * 24 * 60 * 60 * 1000;
}

/** First visible featured game, if any. */
export function getFeaturedGame(): Game | undefined {
  return visibleGames().find((g) => g.featured);
}

export function getFeaturedGames(): Game[] {
  return visibleGames().filter((g) => g.featured);
}

/** Released games with a release date, newest first. */
export function getRecentGames(limit = 4): Game[] {
  return visibleGames()
    .filter((g) => g.status === "released" && releaseTime(g) !== null)
    .sort((a, b) => (releaseTime(b) ?? 0) - (releaseTime(a) ?? 0))
    .slice(0, limit);
}

/** Library order: featured first, then newest release, then title. */
export function getLibraryGames(): Game[] {
  return [...visibleGames()].sort((a, b) => {
    if (Boolean(a.featured) !== Boolean(b.featured)) return a.featured ? -1 : 1;
    const ta = releaseTime(a) ?? -Infinity;
    const tb = releaseTime(b) ?? -Infinity;
    if (ta !== tb) return tb - ta;
    return a.title.localeCompare(b.title);
  });
}

/** Same genre / shared tags first, then most recent. Never the game itself. */
export function getRelatedGames(game: Game, limit = 3): Game[] {
  const tags = new Set((game.tags ?? []).map((t) => t.toLowerCase()));
  const score = (g: Game) =>
    (slugify(g.genre) === slugify(game.genre) ? 10 : 0) +
    (g.tags ?? []).filter((t) => tags.has(t.toLowerCase())).length;
  return visibleGames()
    .filter((g) => g.slug !== game.slug)
    .sort((a, b) => score(b) - score(a) || (releaseTime(b) ?? -Infinity) - (releaseTime(a) ?? -Infinity))
    .slice(0, limit);
}

export interface GenreOption {
  slug: string;
  label: string;
  count: number;
}

/** Genres present in the visible catalog, alphabetical. */
export function getGenres(list: readonly Game[] = visibleGames()): GenreOption[] {
  const map = new Map<string, GenreOption>();
  for (const g of list) {
    const slug = slugify(g.genre);
    const entry = map.get(slug);
    if (entry) entry.count += 1;
    else map.set(slug, { slug, label: g.genre, count: 1 });
  }
  return [...map.values()].sort((a, b) => a.label.localeCompare(b.label));
}

export const statusLabels: Record<GameStatus, string> = {
  released: "Released",
  "early-access": "Early access",
  "in-development": "In development",
  "coming-soon": "Coming soon",
};

/** Human status shown in info panels ("Demo build" for demo entries). */
export function statusText(game: Game): string {
  return game.demo ? "Demo build" : statusLabels[game.status];
}

export function formatDate(iso: string): string {
  const t = Date.parse(`${iso}T00:00:00Z`);
  if (Number.isNaN(t)) return iso;
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(t);
}

/** Plain-text description trimmed to ~155 chars for meta tags. */
export function metaDescription(text: string, max = 155): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > 80 ? lastSpace : cut.length).replace(/[,.;:\s]+$/, "")}…`;
}

export function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** Search haystack: title, tagline and tags. */
export function matchesQuery(game: Game, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const hay = [game.title, game.tagline, ...(game.tags ?? [])].join(" ").toLowerCase();
  return q.split(/\s+/).every((word) => hay.includes(word));
}

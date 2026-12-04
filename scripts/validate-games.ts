/**
 * Validates src/data/games.ts (and news.ts) before every build.
 * Errors fail the build (exit 1); warnings are printed and the build continues.
 *
 *   npm run validate-games
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { games, type Game } from "../src/data/games";
import { news } from "../src/data/news";
import { site } from "../src/config/site";

const ROOT = path.resolve(import.meta.dirname, "..");
const PUBLIC = path.join(ROOT, "public");

const errors: string[] = [];
const warnings: string[] = [];

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const STATUSES = new Set(["released", "early-access", "in-development", "coming-soon"]);
const PLATFORMS = new Set(["Browser", "Desktop", "Mobile"]);
const RASTER_OG = /\.(png|jpe?g)$/i;

function isValidDate(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

function publicFileExists(urlPath: string): boolean {
  if (!urlPath.startsWith("/")) return false;
  const clean = decodeURIComponent(urlPath.split(/[?#]/)[0] ?? "");
  const file = path.join(PUBLIC, clean);
  if (!file.startsWith(PUBLIC)) return false;
  return existsSync(file) && statSync(file).isFile();
}

/** True if an HTML file loads anything by a relative URL ("./x", "x", "../x"). */
export function hasRelativeUrls(html: string): boolean {
  for (const m of html.matchAll(/\b(?:src|href)\s*=\s*["']([^"']*)["']/gi)) {
    const value = m[1] ?? "";
    if (value && !/^(?:[a-z][a-z0-9+.-]*:|\/|#)/i.test(value)) return true;
  }
  return false;
}

function requireText(game: Game, field: keyof Game, label = String(field)): void {
  const value = game[field];
  if (typeof value !== "string" || value.trim() === "") {
    errors.push(`${game.slug || "(no slug)"}: missing required field "${label}"`);
  }
}

function checkImage(slug: string, label: string, img: { src: string; alt: string; width: number; height: number }): void {
  if (!img.src) errors.push(`${slug}: ${label} has no src`);
  else if (!publicFileExists(img.src)) errors.push(`${slug}: ${label} file not found in public/: ${img.src}`);
  if (!img.alt || img.alt.trim() === "") errors.push(`${slug}: ${label} is missing alt text`);
  if (!(Number.isInteger(img.width) && img.width > 0 && Number.isInteger(img.height) && img.height > 0)) {
    errors.push(`${slug}: ${label} needs positive integer width and height`);
  }
}

const seen = new Map<string, number>();

games.forEach((game, index) => {
  const id = game.slug || `(entry #${index + 1})`;

  // Slug
  if (!game.slug) errors.push(`entry #${index + 1}: missing slug`);
  else if (!SLUG_RE.test(game.slug)) errors.push(`${id}: invalid slug (use lowercase kebab-case)`);
  seen.set(game.slug, (seen.get(game.slug) ?? 0) + 1);

  // Required text
  requireText(game, "title");
  requireText(game, "tagline");
  requireText(game, "description");
  requireText(game, "instructions");
  requireText(game, "genre");

  // Enums
  if (!STATUSES.has(game.status)) errors.push(`${id}: invalid status "${String(game.status)}"`);
  if (!Array.isArray(game.platforms) || game.platforms.length === 0) {
    errors.push(`${id}: needs at least one platform`);
  } else {
    for (const p of game.platforms) if (!PLATFORMS.has(p)) errors.push(`${id}: invalid platform "${p}"`);
  }

  // Dates
  if (game.releaseDate !== undefined && !isValidDate(game.releaseDate)) {
    errors.push(`${id}: invalid releaseDate "${game.releaseDate}" (use YYYY-MM-DD)`);
  }

  // Controls
  game.controls?.forEach((c, i) => {
    if (!c.input?.trim() || !c.action?.trim()) errors.push(`${id}: controls[${i}] needs input and action`);
  });

  // Images
  if (game.cover) checkImage(id, "cover", game.cover);
  game.screenshots?.forEach((s, i) => checkImage(id, `screenshots[${i}]`, s));
  if (game.ogImage !== undefined) {
    if (!publicFileExists(game.ogImage)) errors.push(`${id}: ogImage file not found in public/: ${game.ogImage}`);
    else if (!RASTER_OG.test(game.ogImage)) errors.push(`${id}: ogImage must be a PNG or JPG (social crawlers ignore WebP/AVIF/SVG)`);
  }
  if (game.cover && !RASTER_OG.test(game.cover.src) && !game.ogImage) {
    warnings.push(`${id}: cover is not PNG/JPG and there is no ogImage; social previews fall back to the default og-image.png`);
  }

  // Player
  if (game.player) {
    const { url, aspectRatio } = game.player;
    if (!url) errors.push(`${id}: player.url is empty`);
    else if (!url.startsWith("/play/")) errors.push(`${id}: player.url must live under /play/ (game builds never share a path with pages)`);
    else {
      // Demo builds live in demos/play/ and are copied into public/ only when demos are on.
      const file = game.demo ? path.join(ROOT, "demos", url) : path.join(PUBLIC, url);
      const where = game.demo ? "demos/" : "public/";
      if (!existsSync(file) || !statSync(file).isFile()) errors.push(`${id}: player.url file not found in ${where}: ${url}`);
      else if (!game.demo && existsSync(path.join(ROOT, "demos", "play", game.slug))) errors.push(`${id}: not a demo, but demos/play/${game.slug}/ exists`);
      else if (url.endsWith("/index.html") && hasRelativeUrls(readFileSync(file, "utf8"))) {
        // On Vercel (cleanUrls) the build is served at /play/<slug> with no
        // trailing slash, where "./assets/x.js" resolves to /play/assets/x.js.
        // A <base> tag pins relative paths to the build's own folder.
        const href = url.slice(0, -"index.html".length);
        if (!readFileSync(file, "utf8").includes(`<base href="${href}"`))
          errors.push(`${id}: ${url} uses relative paths but has no <base href="${href}" /> in <head> (it would load blank on Vercel)`);
      }
    }
    if (aspectRatio !== undefined && !/^\d+(\.\d+)?\/\d+(\.\d+)?$/.test(aspectRatio)) {
      errors.push(`${id}: invalid player.aspectRatio "${aspectRatio}" (e.g. "16/9")`);
    }
  }

  // Portal links
  game.alsoOn?.forEach((link, i) => {
    if (!link.platform?.trim()) errors.push(`${id}: alsoOn[${i}] needs a platform name`);
    if (!/^https:\/\//.test(link.url ?? "")) errors.push(`${id}: alsoOn[${i}].url must be an https:// URL`);
  });

  if (game.demo && game.featured) warnings.push(`${id}: demo game is marked featured; it only shows with NEXT_PUBLIC_SHOW_DEMOS=true`);
});

for (const [slug, count] of seen) {
  if (slug && count > 1) errors.push(`duplicate slug "${slug}" (${count} entries)`);
}

// News
const newsIds = new Set<string>();
news.forEach((item, i) => {
  const id = item.id || `news #${i + 1}`;
  if (!item.id || !SLUG_RE.test(item.id)) errors.push(`${id}: news id must be kebab-case`);
  if (newsIds.has(item.id)) errors.push(`${id}: duplicate news id`);
  newsIds.add(item.id);
  if (!isValidDate(item.date)) errors.push(`${id}: invalid news date "${item.date}"`);
  if (!item.title?.trim() || !item.body?.trim()) errors.push(`${id}: news needs a title and body`);
});

const bar = "=".repeat(72);
if (warnings.length) {
  console.warn(`\n${bar}\n⚠  validate-games: ${warnings.length} warning(s)\n${bar}`);
  for (const w of warnings) console.warn(`  - ${w}`);
}
if (errors.length) {
  console.error(`\n${bar}\n✗  validate-games: ${errors.length} error(s)\n${bar}`);
  for (const e of errors) console.error(`  - ${e}`);
  console.error("");
  process.exit(1);
}
console.log(`✓ validate-games: ${games.length} game(s), ${news.length} news item(s) OK`);

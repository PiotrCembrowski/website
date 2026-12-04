/**
 * Runs after `next build`:
 * - Removes raw builds of demo games from out/play/ unless
 *   NEXT_PUBLIC_SHOW_DEMOS=true, so a production export contains no demo at all.
 * - Pins each game build's relative URLs to its own folder with
 *   <base href="/play/<slug>/">. Hosts with "clean URLs" (Vercel's
 *   cleanUrls, Netlify's pretty URLs) may redirect /play/<slug>/index.html to
 *   /play/<slug>, and without the base tag "./assets/x.js" would then resolve
 *   to /play/assets/x.js and the game would load blank.
 */
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { games } from "../src/data/games";
import { site } from "../src/config/site";

const OUT = path.resolve(import.meta.dirname, "..", "out");

if (!existsSync(OUT)) {
  console.error("postbuild: out/ not found — did next build run with output: 'export'?");
  process.exit(1);
}

if (!site.showDemos) {
  for (const game of games.filter((g) => g.demo && g.player)) {
    const dir = path.join(OUT, "play", game.slug);
    if (existsSync(dir)) {
      rmSync(dir, { recursive: true, force: true });
      console.log(`postbuild: removed demo build out/play/${game.slug}/ (NEXT_PUBLIC_SHOW_DEMOS is not true)`);
    }
  }
}

for (const game of games.filter((g) => g.player?.url.endsWith("/index.html"))) {
  const url = game.player!.url;
  const file = path.join(OUT, url.replace(/^\//, ""));
  if (!existsSync(file)) continue;
  const html = readFileSync(file, "utf8");
  if (/<base\s/i.test(html)) continue;
  const href = url.slice(0, -"index.html".length);
  const head = html.match(/<head[^>]*>/i);
  if (!head) {
    console.error(`postbuild: ${url} has no <head>; cannot pin its relative URLs`);
    process.exit(1);
  }
  writeFileSync(file, html.replace(head[0], `${head[0]}<base href="${href}">`));
  console.log(`postbuild: pinned relative URLs of ${url} to ${href}`);
}

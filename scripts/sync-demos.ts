/**
 * Demo game builds (`demo: true` in src/data/games.ts) live in demos/play/<slug>/,
 * outside public/, so no host can serve them by accident: Vercel deploys
 * public/ as-is and never sees edits made to out/ after `next build`.
 *
 * Runs before `next dev` and `next build`:
 *   NEXT_PUBLIC_SHOW_DEMOS=true → copy demos/play/<slug>/ to public/play/<slug>/
 *   otherwise                   → remove public/play/<slug>/
 * public/play/<demo>/ is gitignored.
 */
import { cpSync, existsSync, rmSync } from "node:fs";
import path from "node:path";
import { games } from "../src/data/games";
import { site } from "../src/config/site";

const ROOT = path.resolve(import.meta.dirname, "..");

for (const game of games.filter((g) => g.demo && g.player)) {
  const src = path.join(ROOT, "demos", "play", game.slug);
  const dest = path.join(ROOT, "public", "play", game.slug);
  rmSync(dest, { recursive: true, force: true });
  if (!site.showDemos) continue;
  if (!existsSync(src)) {
    console.error(`sync-demos: demos/play/${game.slug}/ not found`);
    process.exit(1);
  }
  cpSync(src, dest, { recursive: true });
  console.log(`sync-demos: copied demo build to public/play/${game.slug}/`);
}

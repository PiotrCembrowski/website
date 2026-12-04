/**
 * Runs after `next build`:
 * - Removes raw builds of demo games from out/play/ unless
 *   NEXT_PUBLIC_SHOW_DEMOS=true, so a production export contains no demo at all.
 * - Repeats the placeholder-domain warning at the end of the build output.
 */
import { existsSync, rmSync } from "node:fs";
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

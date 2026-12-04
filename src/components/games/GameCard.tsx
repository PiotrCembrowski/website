import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Game } from "@/data/games";
import { isPlayable } from "@/lib/games";
import { GameArt } from "./GameArt";
import { GameBadges } from "./GameBadges";

/**
 * Library / related-games card. The whole card is clickable through one
 * stretched link on the title (a single tab stop, a sensible link name).
 */
export function GameCard({ game, headingLevel = 3 }: { game: Game; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const playable = isPlayable(game);
  return (
    <article className="group card-lift relative flex h-full flex-col border-2 border-line-strong bg-surface hover:border-text focus-within:border-text">
      <div className="card-art relative aspect-[16/10] border-b-2 border-line-strong bg-bg">
        <GameArt game={game} />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <GameBadges game={game} />
        <Heading className="text-d4">
          <Link href={`/games/${game.slug}`} className="stretched-link no-underline focus-visible:outline-none">
            {game.title}
          </Link>
        </Heading>
        <p className="text-[15px] leading-snug text-muted">{game.tagline}</p>
        <p className="label-sm text-muted">
          {game.genre} · {game.platforms.join(" · ")}
        </p>
        <span aria-hidden="true" className="label mt-auto inline-flex items-center gap-2 pt-2 text-accent">
          {playable ? "Play now" : "View"} <ArrowRight size={15} strokeWidth={3} className="transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </article>
  );
}

export function GameGrid({ games, headingLevel = 3 }: { games: Game[]; headingLevel?: 2 | 3 }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" role="list">
      {games.map((g) => (
        <li key={g.slug}>
          <GameCard game={g} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  );
}

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Game } from "@/data/games";
import { isPlayable, statusText } from "@/lib/games";
import { GameArt } from "./GameArt";
import { GameBadges } from "./GameBadges";

/** Large showcase of one game: art in an offset frame + title, meta and CTA. */
export function FeaturedShowcase({ game, headingLevel = 2 }: { game: Game; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const playable = isPlayable(game);
  return (
    <article className="grid items-center gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
      <Link
        href={`/games/${game.slug}`}
        tabIndex={-1}
        aria-hidden="true"
        className="group block"
      >
        <div className="frame-offset card-art relative aspect-[16/10] bg-bg">
          <GameArt game={game} />
        </div>
      </Link>
      <div>
        <GameBadges game={game} />
        <Heading className="mt-5 text-d1">{game.title}</Heading>
        <p className="mt-4 max-w-[46ch] text-[18px] text-text">{game.tagline}</p>
        <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-[15px]">
          <dt className="label-sm self-center text-muted">Genre</dt>
          <dd>{game.genre}</dd>
          <dt className="label-sm self-center text-muted">Platforms</dt>
          <dd>{game.platforms.join(", ")}</dd>
          <dt className="label-sm self-center text-muted">Status</dt>
          <dd>{statusText(game)}</dd>
        </dl>
        <Link href={`/games/${game.slug}`} className="btn btn-primary mt-8">
          {playable ? "Play now" : "View game"}
          <span className="sr-only">: {game.title}</span>
          <ArrowRight aria-hidden="true" size={16} strokeWidth={3} />
        </Link>
      </div>
    </article>
  );
}

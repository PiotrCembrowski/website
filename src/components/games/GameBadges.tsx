import type { Game } from "@/data/games";
import { isNew, statusLabels } from "@/lib/games";
import { NewBadge } from "./NewBadge";

/** NEW / FEATURED / DEMO plus the status badge. */
export function GameBadges({ game, showFeatured = true, showStatus = true }: { game: Game; showFeatured?: boolean; showStatus?: boolean }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {game.releaseDate && game.status === "released" && (
        <NewBadge status={game.status} releaseDate={game.releaseDate} builtIsNew={isNew(game)} />
      )}
      {game.demo && <span className="badge badge-demo">Demo</span>}
      {showFeatured && game.featured && <span className="badge badge-featured">Featured</span>}
      {showStatus && !game.demo && <StatusBadge status={game.status} />}
    </div>
  );
}

export function StatusBadge({ status }: { status: Game["status"] }) {
  return <span className={`badge badge-${status}`}>{statusLabels[status]}</span>;
}

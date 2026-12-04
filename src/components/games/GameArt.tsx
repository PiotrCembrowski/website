import type { Game } from "@/data/games";
import { ImageWithFallback } from "./ImageWithFallback";
import { PlaceholderArt } from "./PlaceholderArt";

/**
 * A game's cover, or generated placeholder art when it has none (or the file
 * fails to load). Fills its parent; the parent sets the aspect ratio.
 * Decorative by default (the title is shown next to it); pass `labelled` when
 * the art stands alone.
 */
export function GameArt({
  game,
  labelled = false,
  priority = false,
  hideTitle = false,
}: {
  game: Pick<Game, "slug" | "title" | "cover">;
  labelled?: boolean;
  priority?: boolean;
  hideTitle?: boolean;
}) {
  const placeholder = (
    <PlaceholderArt
      slug={game.slug}
      title={game.title}
      hideTitle={hideTitle}
      label={labelled ? `${game.title} artwork` : undefined}
    />
  );
  if (!game.cover) return placeholder;
  return (
    <ImageWithFallback
      src={game.cover.src}
      alt={labelled ? game.cover.alt : ""}
      width={game.cover.width}
      height={game.cover.height}
      priority={priority}
      fallback={placeholder}
    />
  );
}

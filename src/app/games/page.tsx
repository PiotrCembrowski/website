import { Suspense } from "react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { FeaturedShowcase } from "@/components/games/FeaturedShowcase";
import { GameCard } from "@/components/games/GameCard";
import { LibraryFilters, LibraryView, type LibraryEntry } from "@/components/games/LibraryFilters";
import { getFeaturedGame, getGenres, getLibraryGames } from "@/lib/games";
import { searchHaystack, slugify } from "@/lib/game-utils";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Games",
  description: "Every Original Bedroom Rockers game in one place. Original browser games you can play right here: no launcher, no install, no account.",
  path: "/games",
});

export default function GamesPage() {
  const games = getLibraryGames();
  const featured = getFeaturedGame();
  const genres = getGenres(games).map(({ slug, label }) => ({ slug, label }));
  const entries: LibraryEntry[] = games.map((g) => ({
    slug: g.slug,
    genre: slugify(g.genre),
    haystack: searchHaystack(g),
    node: <GameCard game={g} />,
  }));

  return (
    <>
      <PageHeader
        label="Games · Library"
        title={
          <>
            All the <span className="text-accent">games.</span>
          </>
        }
        intro={<p>Original browser games, made here and played here. Click one, hit play.</p>}
      />

      {featured && (
        <section aria-labelledby="featured-heading" className="edge-angled bg-surface pb-16">
          <div className="container-site pt-10">
            <div className="mb-10 flex items-center justify-between border-b-2 border-line-strong pb-4">
              <h2 id="featured-heading" className="label font-body text-muted">
                Featured
              </h2>
            </div>
            <FeaturedShowcase game={featured} headingLevel={3} />
          </div>
        </section>
      )}

      <section aria-labelledby="library-heading" className="container-site py-16">
        <h2 id="library-heading" className="mb-8 text-d2">
          Library
        </h2>
        <Suspense fallback={<LibraryView entries={entries} genres={genres} genre="" query="" />}>
          <LibraryFilters entries={entries} genres={genres} />
        </Suspense>
      </section>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { absoluteUrl, playUrl, site } from "@/config/site";
import { JsonLd } from "@/components/ui/JsonLd";
import { GameArt } from "@/components/games/GameArt";
import { GameBadges } from "@/components/games/GameBadges";
import { GameCard } from "@/components/games/GameCard";
import { ControlsTable } from "@/components/games/ControlsTable";
import { ImageWithFallback } from "@/components/games/ImageWithFallback";
import { PlaceholderArt } from "@/components/games/PlaceholderArt";
import { ShareLinks } from "@/components/games/ShareLinks";
import { GamePlayer } from "@/components/player/GamePlayer";
import { StaticPlayer } from "@/components/player/StaticPlayer";
import { formatDate, getGameBySlug, getRelatedGames, isPlayable, paragraphs, statusText, visibleGames } from "@/lib/games";
import { breadcrumbJsonLd, buildMetadata, gameOgImage, videoGameJsonLd } from "@/lib/seo";

// Every game page is pre-rendered from the catalog; unknown slugs → 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return visibleGames().map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/games/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const game = getGameBySlug(slug);
  if (!game) return {};
  return buildMetadata({
    title: game.title,
    description: `${game.tagline} ${game.description}`,
    path: `/games/${game.slug}`,
    image: gameOgImage(game),
    noindex: game.demo,
  });
}

function TitleWords({ title }: { title: string }) {
  const words = title.split(" ");
  if (words.length < 2) return <>{title}</>;
  const last = words.pop();
  return (
    <>
      {words.join(" ")} <span className="text-accent-2">{last}</span>
    </>
  );
}

export default async function GamePage({ params }: PageProps<"/games/[slug]">) {
  const { slug } = await params;
  const game = getGameBySlug(slug);
  if (!game) notFound();

  const url = absoluteUrl(`/games/${game.slug}`);
  const related = getRelatedGames(game, 4);
  const releaseLabel = game.releaseDate ? formatDate(game.releaseDate) : undefined;
  // The h1 already names the game: keep the poster quiet behind the PLAY button.
  const poster = <GameArt game={game} hideTitle />;
  const status = statusText(game);

  return (
    <article>
      <JsonLd
        data={[
          videoGameJsonLd(game),
          breadcrumbJsonLd([
            { name: "Games", path: "/games" },
            { name: game.title, path: `/games/${game.slug}` },
          ]),
        ]}
      />

      <header className="container-site pt-10 pb-8 md:pt-12">
        <nav aria-label="Breadcrumb">
          <ol className="label-sm flex flex-wrap items-center gap-2 text-muted" role="list">
            <li>
              <Link href="/games" className="link-underline hover:text-text">
                Games
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <span aria-current="page" className="text-text">
                {game.title}
              </span>
            </li>
          </ol>
        </nav>
        <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-d1">
              <TitleWords title={game.title} />
            </h1>
            <p className="mt-3 max-w-[52ch] text-[18px] text-text">{game.tagline}</p>
          </div>
          <div className="flex flex-wrap gap-1.5 lg:justify-end">
            <GameBadges game={game} />
            <span className="badge badge-plain">{game.genre}</span>
            <span className="badge badge-plain">{game.platforms.join(" · ")}</span>
          </div>
        </div>
      </header>

      <section aria-label={`Play ${game.title}`} className="container-site">
        {isPlayable(game) && game.player ? (
          <GamePlayer
            slug={game.slug}
            title={game.title}
            src={playUrl(game.player.url)}
            origin={site.playOrigin || "self"}
            aspectRatio={game.player.aspectRatio}
            orientation={game.player.orientation}
            autoload={game.player.autoload}
            sandbox={game.player.sandbox}
            poster={poster}
            statusLabel={status}
            releaseLabel={releaseLabel}
          />
        ) : (
          <StaticPlayer title={game.title} statusLabel={status} releaseLabel={releaseLabel} poster={poster} />
        )}
      </section>

      <div className="container-site grid gap-14 py-16 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-20">
        <div className="min-w-0 space-y-14">
          <section aria-labelledby="about-game">
            <h2 id="about-game" className="text-d3">
              About the game
            </h2>
            <div className="measure mt-5 space-y-4">
              {paragraphs(game.description).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>

          <section aria-labelledby="how-to-play">
            <h2 id="how-to-play" className="text-d3">
              How to play
            </h2>
            <div className="measure mt-5 space-y-4">
              {paragraphs(game.instructions).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>

          {game.controls && game.controls.length > 0 && (
            <section aria-labelledby="controls">
              <h2 id="controls" className="text-d3">
                Controls
              </h2>
              <div className="mt-5 max-w-[640px]">
                <ControlsTable controls={game.controls} />
              </div>
            </section>
          )}
        </div>

        <aside aria-label="Game info" className="h-fit border-t-4 border-accent bg-surface p-6 md:p-7">
          <h2 className="label font-body text-text">Info</h2>
          <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-[15px]">
            <dt className="label-sm self-center text-muted">Genre</dt>
            <dd>{game.genre}</dd>
            <dt className="label-sm self-center text-muted">Platforms</dt>
            <dd>{game.platforms.join(", ")}</dd>
            <dt className="label-sm self-center text-muted">Status</dt>
            <dd>{status}</dd>
            {/* A released game without a date shows no row rather than "Not set". */}
            {(releaseLabel || game.status !== "released") && (
              <>
                <dt className="label-sm self-center text-muted">Released</dt>
                <dd>{releaseLabel ?? "Not announced"}</dd>
              </>
            )}
          </dl>

          {game.alsoOn && game.alsoOn.length > 0 && (
            <div className="mt-8">
              <h3 className="label font-body text-text">Also available on</h3>
              <ul className="mt-3 space-y-1" role="list">
                {game.alsoOn.map((p) => (
                  <li key={p.url}>
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 font-bold hover:text-accent"
                    >
                      {p.platform}
                      <ExternalLink aria-hidden="true" size={14} />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-8">
            <h3 className="label font-body text-text">Share</h3>
            <div className="mt-3">
              <ShareLinks url={url} title={`${game.title} — ${site.name}`} />
            </div>
          </div>
        </aside>
      </div>

      {game.screenshots && game.screenshots.length > 0 && (
        <section aria-labelledby="screenshots" className="edge-angled bg-surface pb-16">
          <div className="container-site pt-10">
            <h2 id="screenshots" className="text-d3">
              Screenshots
            </h2>
            <ul className="mt-8 grid gap-6 md:grid-cols-2" role="list">
              {game.screenshots.map((shot, i) => (
                <li key={shot.src}>
                  <a href={shot.src} className="group block border-2 border-line-strong hover:border-text">
                    <span className="sr-only">Open full size: </span>
                    <div className="card-art bg-bg" style={{ aspectRatio: `${shot.width} / ${shot.height}` }}>
                      <ImageWithFallback
                        src={shot.src}
                        alt={shot.alt}
                        width={shot.width}
                        height={shot.height}
                        fallback={<PlaceholderArt slug={`${game.slug}-shot-${i}`} title={game.title} label={shot.alt} />}
                      />
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section aria-labelledby="more-games" className="container-site py-16">
          <h2 id="more-games" className="border-b-2 border-text pb-4 text-d3">
            More games
          </h2>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4" role="list">
            {related.map((g) => (
              <li key={g.slug}>
                <GameCard game={g} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

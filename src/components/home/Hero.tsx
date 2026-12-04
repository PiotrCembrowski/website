import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { site } from "@/config/site";
import type { Game } from "@/data/games";
import { statusLabels } from "@/lib/games";
import { GameArt } from "@/components/games/GameArt";

const style = (i: number) => ({ ["--i" as string]: i });

/** Homepage hero: typographic wordmark, h1, CTAs, featured art, decorations. */
export function Hero({ featured }: { featured?: Game }) {
  const tape = featured ? (featured.status === "in-development" ? "Now building" : statusLabels[featured.status]) : null;
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden pt-10 pb-16 md:pt-14 md:pb-24">
      {/* Decorations */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="drift absolute top-14 right-[4%] h-[clamp(120px,16vw,220px)] w-[clamp(120px,16vw,220px)] rounded-full border-2 border-accent-2/60">
          <span className="absolute top-[12%] right-[8%] h-3 w-3 bg-accent-2" />
        </div>
      </div>

      <div className="container-site relative">
        <p className="label mb-6 flex items-center gap-3 text-muted rise" style={style(0)}>
          <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 bg-accent" />
          Independent game studio · Original browser games
        </p>

        <p role="img" aria-label={site.name} className="wordmark select-none">
          <span aria-hidden="true" className="block rise text-text" style={style(1)}>
            Original
          </span>
          <span aria-hidden="true" className="wordmark-outline block rise pl-[11%]" style={style(2)}>
            Bedroom
          </span>
          <span aria-hidden="true" className="relative block rise text-right text-accent" style={style(3)}>
            <span
              className="drift-slow absolute bottom-[-8%] left-[36%] hidden h-[clamp(60px,9vw,120px)] w-[clamp(60px,9vw,120px)] md:block"
              style={{
                background:
                  "repeating-linear-gradient(-45deg, var(--color-text) 0 6px, transparent 6px 16px)",
              }}
            />
            Rockers
          </span>
        </p>

        <div className="mt-14 grid items-center gap-14 lg:mt-20 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <h1 id="hero-title" className="text-[clamp(52px,7.4vw,96px)] leading-[0.88]">
              <span className="block rise" style={style(4)}>
                Small rooms.
              </span>
              <span className="mt-1 inline-block bg-accent-2 px-2 pt-1 text-ink rise" style={style(5)}>
                Big worlds.
              </span>
            </h1>
            <p className="mt-6 max-w-[40ch] text-[18px] rise md:text-[19px]" style={style(6)}>
              {site.tagline}
            </p>
            <div className="mt-8 flex flex-wrap gap-4 rise" style={style(7)}>
              <Link href="/games" className="btn btn-primary">
                Explore our games <ArrowRight aria-hidden="true" size={16} strokeWidth={3} />
              </Link>
              <Link href="/about" className="btn btn-secondary">
                About the studio
              </Link>
            </div>
            <p aria-hidden="true" className="mt-8 font-display text-[22px] font-black tracking-[0.3em] text-accent">
              ✕✕✕
            </p>
          </div>

          {featured && (
            <div className="relative mx-auto w-full max-w-[560px] rise lg:ml-auto" style={style(5)}>
              <Link
                href={`/games/${featured.slug}`}
                className="group block rotate-[2.5deg] transition-transform duration-300 hover:rotate-[1deg]"
              >
                <span className="tape absolute -top-3 left-6 z-10">{tape}</span>
                <span className="sr-only">
                  : {featured.title}, {statusLabels[featured.status].toLowerCase()}
                </span>
                <span className="frame-offset card-art relative block aspect-[16/10] bg-bg shadow-[12px_12px_0_var(--color-accent)]">
                  <GameArt game={featured} priority />
                </span>
              </Link>
              <p aria-hidden="true" className="label-sm mt-7 rotate-[2.5deg] text-muted">
                {featured.title} · {statusLabels[featured.status]}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { configuredSocials, site } from "@/config/site";
import { news } from "@/data/news";
import { Hero } from "@/components/home/Hero";
import { SloganTape } from "@/components/home/SloganTape";
import { Manifesto } from "@/components/home/Manifesto";
import { FeaturedShowcase } from "@/components/games/FeaturedShowcase";
import { GameCard } from "@/components/games/GameCard";
import { NewsletterForm } from "@/components/forms/NewsletterForm";
import { JsonLd } from "@/components/ui/JsonLd";
import { formatDate, getFeaturedGame, getRecentGames } from "@/lib/games";
import { buildMetadata, organizationJsonLd, websiteJsonLd } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: `${site.name} — Independent game studio`,
  absoluteTitle: true,
  description: site.slogan,
  path: "/",
});

function SectionHead({ id, label, link }: { id: string; label: string; link?: { href: string; text: string } }) {
  return (
    <div className="mb-10 flex items-center justify-between gap-4 border-b-2 border-line-strong pb-4">
      <h2 id={id} className="label font-body text-muted">
        {label}
      </h2>
      {link && (
        <Link href={link.href} className="label inline-flex min-h-11 items-center gap-2 text-text underline decoration-accent decoration-2 underline-offset-[6px] hover:text-accent">
          {link.text} <ArrowRight aria-hidden="true" size={14} strokeWidth={3} />
        </Link>
      )}
    </div>
  );
}

export default function HomePage() {
  const featured = getFeaturedGame();
  const recent = getRecentGames(4);
  const socials = configuredSocials();
  const latestNews = [...news].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);

  return (
    <>
      <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />

      <Hero featured={featured} />
      <SloganTape />

      {featured && (
        <section aria-labelledby="featured-game" className="bg-surface pt-20 pb-20">
          <div className="container-site">
            <SectionHead id="featured-game" label="Featured game" link={{ href: "/games", text: "All games" }} />
            <div className="reveal">
              <FeaturedShowcase game={featured} headingLevel={3} />
            </div>
          </div>
        </section>
      )}

      {recent.length > 0 && (
        <section aria-labelledby="recent-games" className="container-site py-20">
          <SectionHead id="recent-games" label="Recently released" link={{ href: "/games", text: "All games" }} />
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4" role="list">
            {recent.map((g, i) => (
              <li key={g.slug} className="reveal" style={{ ["--i" as string]: i }}>
                <GameCard game={g} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="studio" className="container-site grid gap-14 py-24 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
        <div className="reveal">
          <p className="label-sm text-muted">The studio</p>
          <h2 id="studio" className="mt-3 text-d2 leading-[0.88]">
            Independent
            <br />
            by design.
          </h2>
          <p className="mt-6 max-w-[46ch]">
            {site.name} is an independent game studio. We make our own browser games and publish them ourselves, right here,
            playable in a click. No launcher, no install, no account.
          </p>
          <Link href="/about" className="label mt-6 inline-flex min-h-11 items-center gap-2 underline decoration-accent decoration-2 underline-offset-[6px] hover:text-accent">
            About the studio <ArrowRight aria-hidden="true" size={14} strokeWidth={3} />
          </Link>
        </div>
        <div className="reveal" style={{ ["--i" as string]: 1 }}>
          <Manifesto />
        </div>
      </section>

      {latestNews.length > 0 && (
        <section aria-labelledby="news" className="container-site pb-24">
          <SectionHead id="news" label="Latest announcements" />
          <ul className="grid gap-6 md:grid-cols-3" role="list">
            {latestNews.map((item) => (
              <li key={item.id} className="reveal border-t-4 border-accent bg-surface p-6">
                <p className="label-sm text-muted">
                  <time dateTime={item.date}>{formatDate(item.date)}</time>
                </p>
                <h3 className="mt-3 text-d4">{item.title}</h3>
                <p className="mt-3 text-[15px] text-muted">{item.body}</p>
                {item.href && (
                  <Link href={item.href} className="label mt-4 inline-flex min-h-11 items-center gap-2 text-accent">
                    Read more <span className="sr-only">: {item.title}</span>
                    <ArrowRight aria-hidden="true" size={14} strokeWidth={3} />
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="community" className="edge-torn mt-6 bg-surface py-20">
        <div className="container-site grid items-end gap-12 lg:grid-cols-2">
          <div className="reveal">
            <p className="label-sm text-muted">Community</p>
            <h2 id="community" className="mt-3 text-d2 leading-[0.88]">
              Stay in
              <br />
              the loop.
            </h2>
            <p className="mt-5">Hear about new games when they drop.</p>
            {socials.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-2" role="list">
                {socials.map((s) => (
                  <li key={s.key}>
                    <a href={s.url} rel="me noopener" className="btn btn-ghost btn-sm">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="reveal" style={{ ["--i" as string]: 1 }}>
            <NewsletterForm endpoint={site.endpoints.newsletter} />
          </div>
        </div>
      </section>
    </>
  );
}

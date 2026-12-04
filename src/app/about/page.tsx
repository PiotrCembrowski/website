import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { site } from "@/config/site";
import { PageHeader } from "@/components/ui/PageHeader";
import { Manifesto } from "@/components/home/Manifesto";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "About",
  description:
    "Original Bedroom Rockers is an independent game studio. We make original browser games, publish them ourselves and keep them one click away.",
  path: "/about",
});

// Values and intent only. No history, names, dates or numbers: nothing here
// needs to be "true" beyond what the studio stands for.
const SECTIONS = [
  {
    id: "name",
    title: "Small rooms, big worlds",
    body: [
      "The name says where games like ours come from: not a tower full of producers, but small rooms and stubborn ideas. We like it that way. A small room is where you can still try the weird thing, throw it out, and try a weirder one.",
      "Big worlds is the promise. Small team energy, no small ambitions.",
    ],
  },
  {
    id: "what",
    title: "What we make",
    body: [
      "Original HTML5 games that run in your browser. Every game gets its own page on this site with a permanent address, and you play it right there on the page. No launcher, no install, no account.",
      "Some games are quick to pick up and hard to put down. Some will be stranger. All of them are ours.",
    ],
  },
  {
    id: "independent",
    title: "Why independent",
    body: [
      "Nobody tells us what to make next. That freedom is the whole point, so we protect it: we publish our own games, on our own site, on our own terms.",
      "If a game also shows up on a games portal, great: more people get to play it. But this site is home. Portals are an extra door, never the house.",
    ],
  },
  {
    id: "original",
    title: "Original ideas, real gameplay",
    body: [
      "We don't clone. Every game starts from an idea of our own and earns its place by being fun to play, not by looking like something that sold well last year.",
      "We sweat the parts you feel: controls that answer instantly, rules you understand in seconds, sessions that respect your time. The art can be rough and handmade. The controls can't.",
    ],
  },
  {
    id: "respect",
    title: "Respect for players",
    body: [
      "No trackers on this site, no cookie banners, no dark patterns. You came to play, so the games load on click and get out of your way.",
    ],
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        label="About the studio"
        title={
          <>
            Independent <span className="text-accent">by design.</span>
          </>
        }
        intro={
          <p>
            We&apos;re {site.name}: an independent game studio making original games for the browser. Here&apos;s what we believe
            in, and how we work.
          </p>
        }
      />

      <div className="container-site grid gap-16 pb-20 lg:grid-cols-[220px_1fr] lg:gap-20">
        <nav aria-label="On this page" className="hidden lg:block">
          <ol className="sticky top-8 space-y-1" role="list">
            {SECTIONS.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="flex min-h-11 items-center gap-3 text-[15px] font-bold no-underline hover:text-accent">
                  <span className="label-sm text-accent">{String(i + 1).padStart(2, "0")}</span>
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="space-y-16">
          {SECTIONS.map((s, i) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="reveal scroll-mt-8">
              <p aria-hidden="true" className="label-sm text-accent">
                {String(i + 1).padStart(2, "0")}
              </p>
              <h2 id={`${s.id}-h`} className="mt-2 text-d2 leading-[0.9]">
                {s.title}
              </h2>
              <div className="measure mt-5 space-y-4 text-[18px]">
                {s.body.map((p, j) => (
                  <p key={j}>{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>

      <section aria-label="Our principles" className="edge-angled bg-surface pb-20">
        <div className="container-site pt-12">
          <div className="reveal">
            <Manifesto />
          </div>
          <div className="mt-14 flex flex-wrap items-center gap-4">
            <Link href="/games" className="btn btn-primary">
              Play our games <ArrowRight aria-hidden="true" size={16} strokeWidth={3} />
            </Link>
            <Link href="/contact" className="btn btn-secondary">
              Get in touch
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

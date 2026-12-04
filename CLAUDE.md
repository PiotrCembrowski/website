# CLAUDE.md — conventions for this repo

Studio website for **Original Bedroom Rockers** (independent game studio). Next.js 16 App Router, React 19, TypeScript 6 strict, Tailwind v4, **fully static export**. See README.md for scripts, env vars and deployment.

## Ground rules

- **Never invent facts.** No people, founding dates, history, team size, awards, quotes, stats, emails, phone numbers or social handles. Missing info → `null` or a placeholder in `src/config/site.ts` / data files with a `// TODO(owner):` comment. Copy about the studio is values and intent, first-person plural.
- **No fake functionality.** No dead `#` links, no forms that pretend to submit, no social icons for unset profiles. Unconfigured features are hidden or say "coming soon" (plain text, not links).
- **No third-party scripts, trackers, cookies, embeds or font CDNs.** The one exception is Vercel Web Analytics (`<Analytics />` in `app/layout.tsx`): cookieless, its script served from our own `/_vercel/insights/` path, rendered only in Vercel builds (`VERCEL=1`). Add nothing else. Share links are plain intent URLs. Game builds in `public/play/` must not load third-party scripts either (strip portal SDKs; see `scripts/games/`).
- **Keep dependencies minimal.** Runtime deps: next, react, react-dom, lucide-react, @vercel/analytics. Justify anything new. Prefer CSS and `IntersectionObserver` over animation libraries.
- Read `node_modules/next/dist/docs/` before relying on remembered Next.js APIs: version 16 differs from older docs (async `params`, no `next lint`, Turbopack default, `PageProps<'/route'>` helpers from `next typegen`).

## Static export limits

`output: "export"`: no Server Actions, no route handlers reading the request, no cookies/headers, no `headers`/`redirects`/`rewrites` in `next.config`, no proxy/middleware, no ISR, no default image optimization (`images.unoptimized`; use plain `<img>` with width/height, pre-optimized WebP/AVIF). `sitemap.ts`/`robots.ts` need `export const dynamic = "force-static"`. Dynamic routes need `generateStaticParams` + `dynamicParams = false`. `useSearchParams` must sit inside `<Suspense>` with a fallback that renders the full content. Update query strings with `window.history.replaceState` (Next syncs it with `useSearchParams`, no navigation). Forms POST with client `fetch` to `NEXT_PUBLIC_*` endpoints.

## Data

- `src/data/games.ts` is the **only** place a game is defined. Everything (library, filters, homepage, related, game page, metadata, sitemap, static params) derives from it through `src/lib/games.ts`. Keep `games.ts` free of `@/` imports (build scripts load it).
- `npm run validate-games` runs before every build; add a check there when adding a catalog field.
- NEW is computed (released within 30 days), never stored. Demo games (`demo: true`) are hidden unless `NEXT_PUBLIC_SHOW_DEMOS=true`, never in the sitemap. Their builds live in `demos/play/<slug>/` and `scripts/sync-demos.ts` copies them into `public/play/` only when demos are on. Never post-process `out/`: Vercel deploys `public/` and the Next build directly and never sees it.
- Game builds with relative asset paths need `<base href="/play/<slug>/" />` in `<head>` (Vercel `cleanUrls` serves them at `/play/<slug>` without a trailing slash). `validate-games` enforces it.
- Pages and builds never share a path: page `/games/<slug>`, build `/play/<slug>/index.html`.
- Client components import pure helpers from `src/lib/game-utils.ts`, never `src/lib/games.ts` (that pulls the whole catalog into the bundle). Pass data and server-rendered nodes as props instead.

## Components

- **Server components by default.** `"use client"` only for: player, library filters, forms, mobile menu (`SiteNav`), share actions, NEW badge, image fallback, `RouteEffects` (route-change focus + reveal observer). Keep client islands small.
- `components/ui/` primitives, `layout/` shell, `games/` cards/art/badges, `player/` the game player, `forms/`, `home/` homepage sections.
- Per-route metadata via `buildMetadata()` in `src/lib/seo.ts` (title template, canonical, OG, Twitter). JSON-LD via `<JsonLd>` with helpers from `seo.ts`.
- Game art: `<GameArt>` = cover image, or `<PlaceholderArt>` (deterministic SVG seeded from the slug, palettes A/B/C) when the cover is missing or fails to load.
- Player: `GamePlayer` state machine idle → checking (HEAD) → loading (iframe, 20 s timeout) → playing | error | unavailable. Integrations go through `PlayerHost` (`src/lib/player-host.ts`); the default is a no-op. **No ads.**

## Design tokens (src/app/globals.css `@theme`)

| Token | Value | Use |
|---|---|---|
| `bg` | `#101010` | page |
| `surface` | `#191919` | cards, alternating sections |
| `line` / `line-strong` | `#2E2E2E` / `#3A3A3A` | borders (decorative only) |
| `text` | `#F4F1EA` | body text |
| `muted` | `#9A968E` | secondary text, labels |
| `accent` | `#FF5A1F` | primary actions |
| `accent-2` | `#B7F34A` | badges, highlights, focus ring |
| `ink` | `#101010` | **all text on accent / accent-2 fills** (off-white on orange fails AA) |

- Type: `font-display` (Big Shoulders 900, uppercase headings) and `font-body` (Archivo). Sizes `text-hero`, `text-d1`…`text-d4`. Labels: `.label` / `.label-sm` (800, uppercase, tracked).
- Components classes: `.btn .btn-primary | .btn-secondary | .btn-ghost` (+ `.btn-sm`), `.badge .badge-new|featured|demo|in-development|early-access|coming-soon|released|plain`, `.tape`, `.kbd`, `.frame-offset`, `.edge-angled`, `.edge-torn`, `.stretched-link`, `.card-art`, `.card-lift`, `.reveal`, `.rise` (with `--i` for stagger), `.drift`.
- Focus ring: 3 px lime outline, 3 px offset, global `:focus-visible`. Min target 44 px. Check every new text/background pair against WCAG AA.
- Motion: animate only `transform` and `opacity`. Respect `prefers-reduced-motion` (handled globally in `globals.css`). Content must be visible without JS: hide-then-reveal only under `html.js`.

## Accessibility

One `<h1>` per page (`RouteEffects` focuses it after client navigation). Skip link, `aria-current` in nav, labelled controls, `aria-live` for filter counts, `role="status"` for player and form state. Lists with Tailwind's `list-style: none` keep `role="list"` (Safari); the lint config allows it.

## Before committing

```bash
npm run typecheck && npm run lint && npm run build && npm run check-build
```

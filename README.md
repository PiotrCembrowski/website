# Original Bedroom Rockers — studio website

The home of **Original Bedroom Rockers**, an independent game studio. Visitors find the studio's HTML5 games here and play them right on the page.

> Independent minds. Original games. No rules but fun.

- **Next.js 16 (App Router) + React 19 + TypeScript 6 (strict)**, fully static (`output: "export"`).
- **Tailwind CSS v4** with design tokens in `src/app/globals.css` (`@theme`).
- **No cookies, no third-party scripts, no font CDNs.** Fonts are downloaded at build time by `next/font` and served from our own domain.
- **Analytics: Vercel Web Analytics only** (`@vercel/analytics`, cookieless). It renders only in builds made on Vercel (`VERCEL=1`), loads its script from the site's own `/_vercel/insights/` path, and needs Web Analytics enabled in the Vercel project (Project → Analytics → Enable). Builds made anywhere else ship no analytics at all.
- Runtime dependencies: `next`, `react`, `react-dom`, `lucide-react` (UI icons). Nothing else.

---

## Setup

Requires **Node.js 20.9+** (22 recommended).

```bash
npm ci
```

```bash
npm run dev
```

Open http://localhost:3000. To see the demo game (Amp Catch) locally:

```bash
NEXT_PUBLIC_SHOW_DEMOS=true npm run dev
```

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Dev server (Turbopack). |
| `npm run build` | `sync-demos` (copies demo builds from `demos/play/` into `public/play/` only when demos are on, otherwise removes them) → `validate-games` → `next build` (static export to `out/`). Nothing edits `out/` afterwards: Vercel deploys from `public/` and the Next.js build directly, so `out/` edits would never reach it. |
| `npm run typecheck` | `next typegen` + `tsc --noEmit`. |
| `npm run lint` | ESLint (flat config): `eslint-config-next` (core web vitals + TypeScript) + `jsx-a11y` recommended. |
| `npm run validate-games` | Checks the game catalog and news: slugs, required fields, alt text, dates, and that every `player.url`, cover, screenshot and `ogImage` file exists in `public/`. Runs before every build. |
| `npm run check-build` | Inspects `out/` after a build: static HTML for every route and game, correct title/description/canonical/Open Graph/Twitter tags, one `<h1>`, JSON-LD, `404.html`, `sitemap.xml`, `robots.txt`, no demo leaks, no external scripts. Run with the same `NEXT_PUBLIC_SHOW_DEMOS` as the build. |
| `npm run preview` | Serves `out/` at http://localhost:3000 the way Netlify/Cloudflare do: clean URLs, real 404s with `404.html`, HEAD support. `PORT=4000 npm run preview` to change the port. |
| `npm run og-image` | Re-renders `public/og-image.png` (1200×630) from a brand template with Playwright. Needs a build first. |
| `npm run import:tower-defense` | Rebuilds Tower Defense from its own repo into `public/play/tower-defense/` (see below). |

A full local check before deploying:

```bash
npm run typecheck && npm run lint && npm run build && npm run check-build
```

## Environment variables

All are read at **build time** (it's a static site). `NEXT_PUBLIC_*` values end up in the browser bundle, so never put secrets in them.

| Variable | Default | Purpose |
|---|---|---|
| `SITE_URL` | `https://www.originalbedroomrocker.space` | Canonical origin. Every canonical, Open Graph URL, sitemap entry and JSON-LD URL derives from it. Override only for a staging deploy. |
| `NEXT_PUBLIC_SHOW_DEMOS` | unset | `true` shows demo games (`demo: true`, e.g. Amp Catch). Never on in production. Demos never go in the sitemap. |
| `NEXT_PUBLIC_CONTACT_ENDPOINT` | unset | POST endpoint for the contact form (e.g. Formspree). Unset → the form is disabled with a "coming soon" note. |
| `NEXT_PUBLIC_NEWSLETTER_ENDPOINT` | unset | POST endpoint for newsletter sign-ups. Unset → disabled with a "coming soon" note. |
| `NEXT_PUBLIC_PLAY_ORIGIN` | unset (same origin) | Serve game builds from another origin, e.g. `https://play.example.com`. The player HEAD-checks builds before loading them, so that host must send CORS headers allowing the site's origin. |

> **Before switching the forms on:** once an endpoint is set, visitors' personal data goes to a third party. Publish a privacy policy page first.

## Project layout

```
src/
  app/                    routes: / · /games · /games/[slug] · /about · /contact · 404 · sitemap · robots
  config/site.ts          domain, studio name, slogan, socials, contact, endpoints, play origin, flags
  data/games.ts           THE game catalog (single source of truth)
  data/news.ts            announcements (homepage section hidden while empty)
  lib/games.ts            catalog selectors (visible, featured, recent, related, genres, …)
  lib/game-utils.ts       pure helpers safe for client components (no catalog import)
  lib/seo.ts              buildMetadata(), OG image choice, JSON-LD helpers
  lib/placeholder-art.ts  seeded PRNG + palette choice for generated art
  lib/player-host.ts      PlayerHost adapter interface + typed postMessage listener (no-op default)
  components/             ui/ · layout/ · games/ · player/ · forms/ · home/
scripts/                  sync-demos · validate-games · check-build · preview · og-image · games/
demos/play/<slug>/        demo game builds (copied into public/ only when demos are on)
public/
  play/<slug>/            raw game builds (only ever loaded inside the player iframe)
  assets/games/<slug>/    covers, screenshots, OG images
  og-image.png            default social preview (1200×630)
  _headers                response headers for Netlify / Cloudflare Pages
```

Pages and game builds never share a path: `/games/tower-defense` is the page, `/play/tower-defense/index.html` is the build.

---

## How to add a new game

Adding one object to `src/data/games.ts` (plus its files in `public/`) is the **only** step. The library, genre filters, homepage featured/recent sections, related games, the game's own page, its metadata, the sitemap and the static params all update from the catalog.

1. **Pick a slug.** Lowercase kebab-case, unique, permanent: it becomes the URL `/games/<slug>`. Don't change it after launch.
2. **Add the build** (if the game is playable) to `public/play/<slug>/` with an `index.html` at its root. Use **relative** asset paths (e.g. Vite `base: './'`), because the build is served from `/play/<slug>/`. **Put `<base href="/play/<slug>/" />` at the top of the build's `<head>`**: Vercel (`cleanUrls`) redirects `/play/<slug>/index.html` to `/play/<slug>`, where `./assets/x.js` would resolve to `/play/assets/x.js` and the game would load blank. `validate-games` fails the build if a build with relative paths lacks it. Demo builds (`demo: true`) go in `demos/play/<slug>/` instead; `scripts/sync-demos.ts` copies them into `public/` only when `NEXT_PUBLIC_SHOW_DEMOS=true` (and gitignore that `public/play/<slug>/`). No third-party scripts: strip portal SDKs from the site's copy of the build (see how Tower Defense does it below).
3. **Add images** (optional) to `public/assets/games/<slug>/`, already optimized (WebP/AVIF for covers and screenshots). Note each image's width and height.
   - `cover`: e.g. 1600×1000. Without one, the site generates poster-style placeholder art from the slug.
   - `ogImage`: a 1200×630 **PNG or JPG** for social previews (crawlers ignore WebP). Without one, a PNG/JPG cover is used, else the default `og-image.png`.
   - `screenshots`: any size; give each one real `alt` text.
4. **Add the entry** to `games` in `src/data/games.ts`:

   ```ts
   {
     slug: "my-game",
     title: "My Game",
     tagline: "One line for the card.",
     description: "First paragraph.\n\nSecond paragraph.",
     instructions: "How to play, in a paragraph or two.",
     controls: [
       { input: "[←] [→] or [A] [D]", action: "Move" },   // [Key] renders as <kbd>
       { input: "Tap", action: "Jump" },
     ],
     genre: "Arcade",                     // filter chips come from genres in use
     tags: ["platformer", "retro"],       // searchable
     platforms: ["Browser", "Mobile"],
     status: "released",                  // released | early-access | in-development | coming-soon
     releaseDate: "2027-03-01",           // drives "recently released" and the computed NEW badge (30 days)
     featured: false,                     // the first featured game is the homepage/hero showcase
     cover: { src: "/assets/games/my-game/cover.webp", alt: "…", width: 1600, height: 1000 },
     ogImage: "/assets/games/my-game/og.jpg",
     screenshots: [{ src: "/assets/games/my-game/shot-1.webp", alt: "…", width: 1600, height: 900 }],
     player: {
       url: "/play/my-game/index.html",
       aspectRatio: "16/9",               // default 16/9
       orientation: "landscape",          // portrait games get a max height on desktop
       // autoload: false,                // default: iframe only created after the PLAY click
       // sandbox: "…",                   // override the default sandbox if the game needs it
     },
     alsoOn: [{ platform: "CrazyGames", url: "https://…" }],  // optional outbound links
   }
   ```

   Leave out `player` for a game that isn't playable yet: its page shows "Not playable yet" with its status and release date.
5. **Check and build:**

   ```bash
   npm run validate-games
   ```

   ```bash
   npm run build && npm run check-build
   ```

   ```bash
   npm run preview
   ```

   Open `/games/<slug>` in the preview, press Play, try fullscreen and restart.

**Optional game ↔ site messages.** A build may `parent.postMessage({ source: "obr-game", type: "ready" | "start" | "pause" | "resume" | "gameover" | "error", score? }, "*")`. The player only accepts messages from the game's own iframe and origin, and passes them to a `PlayerHost` (`src/lib/player-host.ts`). The default host does nothing: no ads, no analytics.

### Updating Tower Defense

Tower Defense lives in its own repository (`PiotrCembrowski/tower-defence`, Vite + React). Its site build is made by:

```bash
npm run import:tower-defense -- /path/to/tower-defence
```

(default path: `../tower-defence`). The script exports the checked-out commit, applies `scripts/games/tower-defense.patch`, builds, and replaces `public/play/tower-defense/`. The patch makes two changes for the site build only:

1. removes the CrazyGames SDK `<script>` (no third-party scripts on this site; the game falls back to its built-in local adapter);
2. shows the "+$75 ad" rewarded-ad button only on CrazyGames (off-portal it showed no ad and just granted cash).

If the patch stops applying after the game changes, update it, or move both changes into the game repo behind a build flag.

### Updating Nimbus Acres

Nimbus Acres lives in its own repository (`PiotrCembrowski/farm`, Vite + React + PixiJS). Its site build is made by:

```bash
npm run import:nimbus-acres -- /path/to/farm
```

(default path: `../farm`). Same flow as Tower Defense, with `scripts/games/nimbus-acres.patch`, which for the site build only:

1. removes the Google Fonts `<link>`s and bundles Fredoka and Nunito from `@fontsource` packages (installed for the build only, not added to the game's `package.json`);
2. always uses the no-op platform adapter, so the CrazyGames SDK adapter isn't in the build;
3. adds `<base href="/play/nimbus-acres/" />` to `<head>`.

The script fails if the output still references a font CDN or the CrazyGames SDK. The game saves progress in `localStorage` under `nimbus-acres:save:v1` (no cookies).

---

## Deployment

`npm run build` writes a plain static site to `out/`. Any static host works. Every route ships as real HTML with its own title and meta tags.

### Clean URLs and 404s (read this first)

`trailingSlash: false` makes Next export `/games/tower-defense` as `out/games/tower-defense.html`, and every canonical URL has no trailing slash and no `.html`. The host must serve `games/tower-defense.html` **at `/games/tower-defense` with a 200 and no redirect**, and serve `out/404.html` with a **404 status** for anything unknown.

> ⚠️ **Never add a catch-all "serve `/index.html` with 200" rewrite** (an SPA fallback such as `/* /index.html 200`). The game player HEAD-checks each build before loading it, because a static host serves its 404 page for a missing build and the iframe's `load` event still fires. With an SPA fallback, missing builds answer 200 and look present. **Cloudflare Pages switches to SPA mode automatically when there is no `404.html`**, so keep `app/not-found.tsx`: it's what produces `out/404.html`.

The settings below follow each host's documented behaviour for static files; `npm run preview` mimics it locally. After the first real deploy, confirm it with:

```bash
curl -sI https://YOUR-DOMAIN/games/tower-defense | head -1
```

```bash
curl -sI https://YOUR-DOMAIN/play/nope/index.html | head -1
```

The first must be `200` (not a 301/308), the second `404`.

### Netlify

- `netlify.toml` is included: build `npm run build`, publish `out`, Node 22.
- Netlify serves `/games/tower-defense` from `games/tower-defense.html` and uses `404.html` for unknown paths with a 404 status. No redirects are needed; don't add any.
- Headers come from `public/_headers` (copied to `out/_headers`).
- Set `SITE_URL` (and any endpoints) under Site configuration → Environment variables.

### Vercel

- Import the repo; the **Next.js** framework preset detects `output: "export"` and deploys `out/` as static files with clean URLs and `404.html`.
- `vercel.json` sets `cleanUrls: true` and `trailingSlash: false` (needed if the project is ever deployed with the "Other" preset and output directory `out`), plus the same headers as `_headers`.
- Set `SITE_URL` (and any endpoints) under Project → Settings → Environment Variables.

### Cloudflare Pages

- Build command `npm run build`, output directory `out`, environment variable `NODE_VERSION=22` (plus `SITE_URL`, endpoints).
- Pages serves `/games/tower-defense` from `games/tower-defense.html` (and redirects `/games/tower-defense.html` → `/games/tower-defense`), and serves `404.html` with a 404 status because the file exists. Don't add a `_redirects` catch-all.
- Headers come from `public/_headers`.

### Before going live

- The domain (`https://www.originalbedroomrocker.space`, in `src/config/site.ts`; it matches the primary domain in Vercel, where the bare domain redirects to `www.`) is baked into canonicals, the sitemap and OG tags at build time: change it there and rebuild if it ever moves.
- Work through the `TODO(owner)` list: `grep -rn "TODO(owner)" src scripts public`.

---

## Notes

- **Fonts:** Big Shoulders (display, `opsz` axis) and Archivo (body) via `next/font/google`, self-hosted at build time. If the build machine can't reach Google Fonts, switch to `@fontsource-variable/*` files loaded with `next/font/local`. Only the display face's `latin` file is preloaded; `latin-ext` (Polish) faces are still declared and load on demand through `unicode-range`.
- **Lint stack:** ESLint is pinned to 9.x because `eslint-plugin-jsx-a11y` (6.10.2, latest) doesn't support ESLint 10 yet; npm prints a deprecation notice for ESLint 9. TypeScript is pinned to `~6.0` because typescript-eslint supports `<6.1.0`.
- **JS size:** a blank Next 16.5 App Router page ships ~172 KB gzipped of framework JS (React DOM + router). This site adds ~9 KB on the homepage. See the final report for measured numbers.
- **Motion:** everything respects `prefers-reduced-motion`. Content is visible without JavaScript; reveal animations only hide content after an inline script marks `<html class="js">` (and undo that if the app never hydrates).

/**
 * THE game catalog: the single source of truth for every game on the site.
 *
 * Adding an object to `games` (plus its build in `public/play/<slug>/` and any
 * images in `public/assets/games/<slug>/`) is the only step needed for a game
 * to appear in the library, filters, homepage, related games, its own page,
 * metadata, the sitemap and the static params. `npm run validate-games`
 * (run before every build) checks every entry.
 *
 * Rules: never invent facts. Unknown copy stays a `TODO(owner)` placeholder.
 *
 * This file must stay dependency-free (no `@/` imports): build scripts load it
 * directly with tsx.
 */

export type GameStatus = "released" | "early-access" | "in-development" | "coming-soon";
export type Platform = "Browser" | "Desktop" | "Mobile";

export interface GameImage {
  /** Path under /public, e.g. "/assets/games/<slug>/cover.webp". */
  src: string;
  alt: string;
  /** Intrinsic size in px. Required so pages never shift while images load. */
  width: number;
  height: number;
}

export interface Game {
  /** URL id: unique, kebab-case. Page lives at /games/<slug>. */
  slug: string;
  title: string;
  /** One line, used on cards. */
  tagline: string;
  /** 1–3 paragraphs separated by blank lines. Also the meta description (trimmed to ~155 chars). */
  description: string;
  /** How to play. Paragraphs separated by blank lines. */
  instructions: string;
  /** Keys in square brackets render as <kbd>: "[←] [→] or [A] [D]". */
  controls?: { input: string; action: string }[];
  /** Primary genre (display text). Filters use slugify(genre). */
  genre: string;
  tags?: string[];
  platforms: Platform[];
  status: GameStatus;
  /** ISO date (YYYY-MM-DD). Drives "recent" sorting and the computed NEW badge. */
  releaseDate?: string;
  featured?: boolean;
  /** null → generated placeholder art seeded from the slug. */
  cover: GameImage | null;
  /** Optional 1200×630 PNG/JPG for social previews. */
  ogImage?: string;
  screenshots?: GameImage[];
  player?: {
    /** e.g. "/play/<slug>/index.html" — must exist in /public. */
    url: string;
    /** Default "16/9". */
    aspectRatio?: `${number}/${number}`;
    orientation?: "landscape" | "portrait";
    /** Default false: the iframe is only created after the PLAY click. */
    autoload?: boolean;
    /** Overrides the player's default sandbox. */
    sandbox?: string;
  };
  /** true → hidden unless NEXT_PUBLIC_SHOW_DEMOS=true; never in the sitemap. */
  demo?: boolean;
  /** Optional portal pages ("Also available on"), outbound links only. */
  alsoOn?: { platform: string; url: string }[];
}

export const games: Game[] = [
  {
    slug: "tower-defense",
    // TODO(owner): confirm title. The game build itself is titled
    // "NEON LINE TD" (marked as a placeholder name in its own repository).
    title: "Tower Defense",
    // Copy below is taken from the game's own submission kit and in-game
    // help (PiotrCembrowski/tower-defence: submission/README.md, HowToPlay).
    // TODO(owner): review the tagline and description.
    tagline: "A neon tower defense where color is everything.",
    description: [
      "Hold the line against 50 waves of neon enemies. Every wave brings enemies of a single type, and each type has a color: Shard (cyan), Phase (violet), Cinder (ember) and Gilt (gold). Weapons deal 150% damage to enemies of their own color and only 50% to one other, so check the wave preview and build the right colors.",
      "Twelve weapons in four color families, ten upgrade levels each with new perks at levels 4, 7 and 10. Every fifth wave the Monolith boss arrives, and if it reaches the end of the path the run is over. Five hand-built maps, including crossing lanes and two-gate boss maps.",
    ].join("\n\n"),
    instructions: [
      "Pick a weapon from the grid, then tap an empty tile next to the path to build it. Tap a tower to upgrade it (up to level 10) or sell it. Tap or hover an enemy to see its HP and colors.",
      "Press Send wave to start. The next wave starts by itself a few seconds after each clear. Gold comes from kills, a bonus for every wave cleared, and 10% interest on gold you keep in the bank.",
    ].join("\n\n"),
    controls: [
      { input: "Click / tap", action: "Pick a weapon, build, select a tower or enemy" },
      { input: "[1]–[4] · [Q]–[R] · [Z]–[V]", action: "Select a weapon" },
      { input: "[U]", action: "Upgrade the selected tower" },
      { input: "[S]", action: "Sell the selected tower" },
      { input: "[Space]", action: "Send the next wave / pause" },
      { input: "[Esc]", action: "Deselect" },
    ],
    genre: "Strategy",
    tags: ["tower defense", "neon", "upgrades", "boss waves"],
    platforms: ["Browser", "Mobile"],
    // TODO(owner): switch to "released" and set releaseDate when it launches.
    status: "in-development",
    featured: true,
    // TODO(owner): replace with real cover art (e.g. 1600×1000 WebP).
    cover: null,
    ogImage: "/assets/games/tower-defense/og.jpg",
    screenshots: [
      {
        src: "/assets/games/tower-defense/gameplay.webp",
        alt: "Tower Defense mid-wave: cyan and ember lanes wind across a dark grid while colored towers fire on diamond-shaped enemies; the weapon grid sits on the right.",
        width: 1600,
        height: 765,
      },
      {
        src: "/assets/games/tower-defense/board.webp",
        alt: "The Meridian Cross map: two glowing paths, one cyan and one ember, crossing on a dark grid with towers placed beside them.",
        width: 1569,
        height: 896,
      },
    ],
    player: {
      url: "/play/tower-defense/index.html",
      aspectRatio: "16/9",
      orientation: "landscape",
    },
    // TODO(owner): add `alsoOn: [{ platform: "CrazyGames", url: "…" }]` once
    // the game is live on a portal.
  },
  {
    slug: "nimbus-acres",
    title: "Nimbus Acres",
    // Copy below is taken from the game's own README and title screen
    // (PiotrCembrowski/farm). TODO(owner): review the tagline and description.
    tagline: "Tend the floating isles at dusk.",
    description: [
      "A production and time-management game set on floating isles at dusk. Creatures on the central isle produce goods, workshops on the islets turn them into finer goods, and the Kite sells them for coins.",
      "Meet each isle's goals quickly to earn up to three stars, across seven isles from Firstlight to Dawnreach. Watch out for Gale Imps: tap one five times to seal it into an Imp Jar before it steals your goods. Progress is saved in your browser.",
    ].join("\n\n"),
    instructions: [
      "Tap bare isle ground to sprout a glowmoss patch (it costs one rain charge); when the Rain Jar is empty, tap it to refill. Creatures eat the moss and drop goods: tap them to store them in the Root Cellar before they fade.",
      "Tap a workshop to turn cellar goods into better ones, then tap the gold bubble to collect. Load the Kite with goods and launch it; coins arrive when it returns. Spend coins on creatures, workshops, upgrades, a bigger cellar and a better Kite.",
    ].join("\n\n"),
    controls: [
      { input: "Click / tap", action: "Sprout moss, collect goods, run workshops, open panels" },
      { input: "Tap a Gale Imp ×5", action: "Seal it into an Imp Jar" },
      { input: "[Esc]", action: "Pause" },
    ],
    genre: "Time management",
    tags: ["farming", "production", "floating isles", "three stars"],
    platforms: ["Browser", "Mobile"],
    // TODO(owner): switch to "released" and set releaseDate when it launches.
    status: "in-development",
    cover: {
      src: "/assets/games/nimbus-acres/cover.webp",
      alt: "Nimbus Acres title screen: a grassy floating isle under a purple dusk sky.",
      width: 1600,
      height: 1000,
    },
    ogImage: "/assets/games/nimbus-acres/og.jpg",
    screenshots: [
      {
        src: "/assets/games/nimbus-acres/gameplay.webp",
        alt: "Isle 1, Firstlight: Fluffbeaks wander between glowmoss patches on a floating isle, a Sun Egg waits to be collected, and the Kite airship is moored below.",
        width: 1600,
        height: 900,
      },
      {
        src: "/assets/games/nimbus-acres/isle-map.webp",
        alt: "The Isle Map: seven isles linked by a dotted path, from Firstlight to Dawnreach, each with three stars to earn.",
        width: 1600,
        height: 900,
      },
    ],
    player: {
      url: "/play/nimbus-acres/index.html",
      aspectRatio: "16/9",
      orientation: "landscape",
    },
  },
  {
    slug: "amp-catch",
    title: "Amp Catch",
    tagline: "Catch the falling notes. Drop three and the set is over.",
    description:
      "A tiny test build that ships with the site so the player can be checked end to end: click to play, loading, fullscreen, restart and exit. Hidden in production builds.",
    instructions:
      "Slide the amp left and right to catch the notes as they fall. Every catch scores a point. Miss three and the set is over.",
    controls: [
      { input: "[←] [→] or [A] [D]", action: "Move the amp" },
      { input: "Drag (touch)", action: "Move the amp" },
      { input: "[P]", action: "Pause" },
      { input: "[Space] / tap", action: "Start / play again" },
    ],
    genre: "Arcade",
    platforms: ["Browser", "Mobile"],
    status: "released",
    cover: null,
    player: {
      url: "/play/amp-catch/index.html",
      aspectRatio: "16/9",
      orientation: "landscape",
    },
    demo: true,
  },
];

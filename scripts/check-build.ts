/**
 * Inspects out/ after `npm run build` and fails on anything a crawler or a
 * visitor would trip over. Run it with the same NEXT_PUBLIC_SHOW_DEMOS value
 * as the build it checks.
 *
 *   npm run build && npm run check-build
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { absoluteUrl, site } from "../src/config/site";
import { games } from "../src/data/games";
import { metaDescription, visibleGames } from "../src/lib/games";

const OUT = path.resolve(import.meta.dirname, "..", "out");
const errors: string[] = [];
const notes: string[] = [];
let checks = 0;

function fail(msg: string) {
  errors.push(msg);
}
function ok(cond: unknown, msg: string) {
  checks++;
  if (!cond) fail(msg);
}

function decode(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function read(rel: string): string | null {
  const file = path.join(OUT, rel);
  return existsSync(file) ? readFileSync(file, "utf8") : null;
}

function meta(html: string, attr: "name" | "property", key: string): string | undefined {
  const re = new RegExp(`<meta[^>]*${attr}="${key.replace(/[:.]/g, "\\$&")}"[^>]*>`, "i");
  const tag = html.match(re)?.[0];
  const content = tag?.match(/content="([^"]*)"/)?.[1];
  return content === undefined ? undefined : decode(content);
}

function jsonLdTypes(html: string): string[] {
  const types: string[] = [];
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const data = JSON.parse(m[1] ?? "");
      for (const item of Array.isArray(data) ? data : [data]) if (item?.["@type"]) types.push(item["@type"]);
    } catch {
      fail("invalid JSON-LD block");
    }
  }
  return types;
}

interface Expect {
  route: string;
  file: string;
  title: string;
  description?: string;
  jsonLd?: string[];
}

const shown = visibleGames();
const expected: Expect[] = [
  { route: "/", file: "index.html", title: `${site.name} — Independent game studio`, description: site.slogan, jsonLd: ["Organization", "WebSite"] },
  { route: "/games", file: "games.html", title: `Games — ${site.name}` },
  { route: "/about", file: "about.html", title: `About — ${site.name}` },
  { route: "/contact", file: "contact.html", title: `Contact — ${site.name}` },
  ...shown.map((g) => ({
    route: `/games/${g.slug}`,
    file: `games/${g.slug}.html`,
    title: `${g.title} — ${site.name}`,
    description: metaDescription(`${g.tagline} ${g.description}`),
    jsonLd: ["VideoGame", "BreadcrumbList"],
  })),
];

if (!existsSync(OUT)) {
  console.error("out/ not found. Run `npm run build` first.");
  process.exit(1);
}

for (const e of expected) {
  const html = read(e.file);
  ok(html, `${e.route}: missing out/${e.file}`);
  if (!html) continue;
  const at = (m: string) => `${e.route}: ${m}`;

  const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "");
  ok(title === e.title, at(`title is "${title}", expected "${e.title}"`));

  const desc = meta(html, "name", "description");
  ok(desc && desc.length >= 50 && desc.length <= 170, at(`meta description missing or wrong length (${desc?.length ?? 0})`));
  if (e.description) ok(desc === e.description, at(`meta description "${desc}" ≠ expected "${e.description}"`));

  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  ok(canonical === absoluteUrl(e.route), at(`canonical is ${canonical}, expected ${absoluteUrl(e.route)}`));

  ok(meta(html, "property", "og:title") === e.title, at("og:title missing or ≠ title"));
  ok(meta(html, "property", "og:description") === desc, at("og:description missing or ≠ description"));
  ok(meta(html, "property", "og:url") === absoluteUrl(e.route), at("og:url ≠ canonical"));
  const ogImage = meta(html, "property", "og:image");
  ok(ogImage?.startsWith(site.siteUrl) && /\.(png|jpe?g)$/i.test(ogImage), at(`og:image must be an absolute PNG/JPG URL on the site (got ${ogImage})`));
  if (ogImage) {
    const local = ogImage.slice(site.siteUrl.length);
    ok(existsSync(path.join(OUT, local)), at(`og:image file not in out/: ${local}`));
  }
  ok(meta(html, "name", "twitter:card") === "summary_large_image", at("twitter:card missing"));

  const h1s = html.match(/<h1[\s>]/g)?.length ?? 0;
  ok(h1s === 1, at(`expected exactly one <h1>, found ${h1s}`));
  ok(/<html lang="en"/.test(html), at("missing <html lang>"));

  const types = jsonLdTypes(html);
  for (const t of e.jsonLd ?? []) ok(types.includes(t), at(`JSON-LD ${t} missing`));

  // No third-party scripts, styles or font CDNs.
  for (const m of html.matchAll(/<(script|link)[^>]+(src|href)="(https?:)?\/\/([^"/]+)[^"]*"/g)) {
    const tag = m[0];
    if (/rel="canonical"|rel="alternate"/.test(tag)) continue;
    fail(at(`external resource: ${tag.slice(0, 120)}`));
  }
  ok(!/fonts\.(googleapis|gstatic)\.com/.test(html), at("references a Google Fonts host"));
}

// 404
const notFound = read("404.html");
ok(notFound, "missing out/404.html");
if (notFound) {
  ok(/<meta name="robots" content="noindex/.test(notFound), "404.html should be noindex");
  ok(/href="\/games"/.test(notFound), "404.html should link to /games");
}

// sitemap + robots
const sitemap = read("sitemap.xml");
ok(sitemap, "missing out/sitemap.xml");
if (sitemap) {
  for (const e of expected.filter((x) => !games.find((g) => `/games/${g.slug}` === x.route)?.demo)) {
    ok(sitemap.includes(`<loc>${absoluteUrl(e.route)}</loc>`), `sitemap.xml missing ${absoluteUrl(e.route)}`);
  }
  for (const g of games.filter((x) => x.demo)) ok(!sitemap.includes(`/games/${g.slug}<`), `sitemap.xml lists demo game ${g.slug}`);
}
const robots = read("robots.txt");
ok(robots, "missing out/robots.txt");
if (robots) {
  ok(robots.includes(`Sitemap: ${absoluteUrl("/sitemap.xml")}`), "robots.txt missing Sitemap line");
  ok(/Disallow: \/play\//.test(robots), "robots.txt should disallow /play/");
}

// Demo games: present only when the flag is on.
for (const g of games.filter((x) => x.demo)) {
  const page = existsSync(path.join(OUT, "games", `${g.slug}.html`));
  const build = g.player ? existsSync(path.join(OUT, g.player.url.replace(/^\//, ""))) : false;
  if (site.showDemos) {
    ok(page, `demo ${g.slug}: page missing although NEXT_PUBLIC_SHOW_DEMOS=true`);
  } else {
    ok(!page, `demo ${g.slug}: page exported in a production build`);
    ok(!build, `demo ${g.slug}: build exported in a production build`);
    const library = read("games.html") ?? "";
    ok(!library.includes(`/games/${g.slug}"`), `demo ${g.slug}: card in the library`);
  }
}

// Player builds for every playable game shown.
for (const g of shown) {
  if (!g.player) continue;
  const file = path.join(OUT, g.player.url.replace(/^\//, ""));
  if (!(site.showDemos || !g.demo)) continue;
  ok(existsSync(file), `${g.slug}: player build missing in out/: ${g.player.url}`);
  if (existsSync(file) && g.player.url.endsWith("/index.html")) {
    const href = g.player.url.slice(0, -"index.html".length);
    const html = readFileSync(file, "utf8");
    if (/\b(src|href)=["']\.\//.test(html)) ok(html.includes(`<base href="${href}"`), `${g.slug}: build has no <base href="${href}"> (relative assets break on clean-URL hosts)`);
  }
}

// Rough size report: total JS shipped.
const jsDir = path.join(OUT, "_next", "static", "chunks");
if (existsSync(jsDir)) {
  const total = readdirSync(jsDir, { recursive: true })
    .map(String)
    .filter((f) => f.endsWith(".js"))
    .reduce((sum, f) => sum + statSync(path.join(jsDir, f)).size, 0);
  notes.push(`all JS chunks (raw, not per page): ${(total / 1024).toFixed(0)} KB`);
}
notes.push(`siteUrl: ${site.siteUrl}`);

for (const n of notes) console.log(`  · ${n}`);
if (errors.length) {
  console.error(`\n✗ check-build: ${errors.length} problem(s) in ${checks} checks`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`✓ check-build: ${checks} checks passed across ${expected.length} routes (+ 404, sitemap, robots)`);

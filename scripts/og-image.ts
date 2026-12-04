/**
 * Renders the default social preview image, public/og-image.png (1200×630),
 * from a brand HTML template with Playwright. Uses the self-hosted font files
 * from the last build (run `npm run build` first). Re-run only when the brand
 * changes; the PNG is committed.
 *
 *   npm run og-image
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { site } from "../src/config/site";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "out");
const chunks = path.join(OUT, "_next", "static", "chunks");

function fontDataUrl(family: string): string {
  const css = readdirSync(chunks)
    .filter((f) => f.endsWith(".css"))
    .map((f) => readFileSync(path.join(chunks, f), "utf8"))
    .join("\n");
  // The basic-latin face is the one whose unicode-range starts at U+0000 / U+00??.
  const faces = css.match(/@font-face\{[^}]*\}/g) ?? [];
  const face = faces.find((f) => f.includes(`font-family:${family};`) && /unicode-range:U\+0000|unicode-range:U\+\?\?/.test(f));
  const url = face?.match(/url\(([^)]+)\)/)?.[1]?.replace(/["']/g, "");
  if (!url) throw new Error(`Font ${family} not found in build CSS. Run npm run build first.`);
  // URLs are either root-relative (/_next/…) or relative to the CSS chunk (../media/…).
  const file = url.startsWith("/") ? path.join(OUT, url) : path.resolve(chunks, url);
  return `data:font/woff2;base64,${readFileSync(file).toString("base64")}`;
}

const display = fontDataUrl("Big Shoulders");
const body = fontDataUrl("Archivo");
const [a, b, c] = site.sloganParts;

const html = `<!doctype html><html><head><style>
@font-face{font-family:D;src:url(${display}) format("woff2");font-weight:100 900}
@font-face{font-family:B;src:url(${body}) format("woff2");font-weight:100 900}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#101010;color:#F4F1EA;font-family:B;position:relative;overflow:hidden}
.label{position:absolute;left:64px;top:56px;font-weight:800;font-size:18px;letter-spacing:.22em;text-transform:uppercase;color:#9A968E;display:flex;gap:14px;align-items:center}
.label i{width:14px;height:14px;background:#FF5A1F;display:block}
.wm{position:absolute;left:58px;top:96px;font-family:D;font-weight:900;font-size:168px;line-height:.8;text-transform:uppercase}
.wm span{display:block}
.o{color:transparent;-webkit-text-stroke:3px #F4F1EA;font-weight:700;padding-left:96px}
.r{color:#FF5A1F;padding-left:300px}
.circle{position:absolute;right:70px;top:46px;width:190px;height:190px;border:3px solid rgba(183,243,74,.6);border-radius:50%}
.circle b{position:absolute;right:20px;top:20px;width:16px;height:16px;background:#B7F34A}
.stripes{position:absolute;left:236px;top:352px;width:130px;height:130px;background:repeating-linear-gradient(-45deg,#F4F1EA 0 7px,transparent 7px 19px)}
.tape{position:absolute;left:-20px;right:-20px;bottom:44px;transform:rotate(-1.6deg);background:#B7F34A;color:#101010;font-family:D;font-weight:900;font-size:46px;text-transform:uppercase;padding:10px 64px;white-space:nowrap}
.x{position:absolute;right:70px;top:300px;font-family:D;font-weight:900;font-size:40px;letter-spacing:.3em;color:#FF5A1F}
</style></head><body>
<div class="circle"><b></b></div>
<div class="label"><i></i>Independent game studio · Original browser games</div>
<div class="stripes"></div>
<div class="wm"><span>Original</span><span class="o">Bedroom</span><span class="r">Rockers</span></div>
<div class="x">✕✕✕</div>
<div class="tape">${a} ✕ ${b} ✕ ${c}</div>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: path.join(ROOT, "public", "og-image.png"), type: "png" });
await browser.close();
console.log("Wrote public/og-image.png (1200×630)");

/**
 * Serves out/ locally, the way Netlify and Cloudflare Pages serve it:
 *   - /games/tower-defense → out/games/tower-defense.html (clean URL, no redirect)
 *   - /                    → out/index.html
 *   - unknown paths        → out/404.html with a real 404 status
 *   - HEAD supported       (the game player HEAD-checks builds)
 *   - gzip for text assets (every real host compresses; without it local
 *     Lighthouse runs are badly skewed)
 * Zero dependencies, so the preview can't drift from host behaviour because of
 * a library's own rewrite rules (e.g. SPA fallbacks).
 *
 *   npm run preview            # http://localhost:3000
 *   PORT=4000 npm run preview
 */
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { createGzip } from "node:zlib";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..", "out");
const PORT = Number(process.env.PORT ?? 3000);

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".wasm": "application/wasm",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
  ".wav": "audio/wav",
};

if (!existsSync(ROOT)) {
  console.error("out/ not found. Run `npm run build` first.");
  process.exit(1);
}

function isFile(p: string): boolean {
  return existsSync(p) && statSync(p).isFile();
}

function resolve(urlPath: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(urlPath);
  } catch {
    return null;
  }
  const target = path.normalize(path.join(ROOT, decoded));
  if (!target.startsWith(ROOT)) return null;
  const candidates = [target, `${target}.html`, path.join(target, "index.html")];
  if (decoded.endsWith("/") && decoded !== "/") candidates.splice(1, 1); // "/x/" never maps to x.html
  return candidates.find(isFile) ?? null;
}

const server = createServer((req, res) => {
  const method = req.method ?? "GET";
  if (method !== "GET" && method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }
  const { pathname } = new URL(req.url ?? "/", "http://localhost");
  const file = resolve(pathname);
  const status = file ? 200 : 404;
  const served = file ?? path.join(ROOT, "404.html");
  const type = TYPES[path.extname(served).toLowerCase()] ?? "application/octet-stream";
  const size = isFile(served) ? statSync(served).size : 0;
  const compressible = /^(text\/|application\/(json|xml)|image\/svg)/.test(type) && size > 1024;
  const gzip = compressible && /\bgzip\b/.test(String(req.headers["accept-encoding"] ?? ""));
  res.writeHead(status, {
    "Content-Type": type,
    ...(gzip ? { "Content-Encoding": "gzip", Vary: "Accept-Encoding" } : { "Content-Length": size }),
    "Cache-Control": "no-cache",
    "X-Content-Type-Options": "nosniff",
  });
  if (method === "HEAD" || !size) {
    res.end();
    return;
  }
  const stream = createReadStream(served);
  if (gzip) stream.pipe(createGzip({ level: 6 })).pipe(res);
  else stream.pipe(res);
  if (process.env.PREVIEW_LOG) console.log(status, method, pathname);
});

server.listen(PORT, () => {
  console.log(`Serving out/ at http://localhost:${PORT}  (clean URLs, real 404s)`);
});

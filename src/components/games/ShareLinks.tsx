import { ShareActions } from "./ShareActions";

/** Plain share-intent links (no SDKs, no tracking) + copy / native share. */
export function ShareLinks({ url, title }: { url: string; title: string }) {
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    { label: "X", name: "Share on X", href: `https://x.com/intent/post?url=${u}&text=${t}` },
    { label: "Facebook", name: "Share on Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { label: "Reddit", name: "Share on Reddit", href: `https://www.reddit.com/submit?url=${u}&title=${t}` },
  ];
  return (
    <div className="space-y-3">
      <ul className="flex flex-wrap gap-2" role="list">
        {links.map((l) => (
          <li key={l.label}>
            <a
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${l.name} (opens in a new tab)`}
              className="btn btn-ghost btn-sm tracking-[0.04em] normal-case"
            >
              {l.label}
            </a>
          </li>
        ))}
      </ul>
      <ShareActions url={url} title={title} />
    </div>
  );
}

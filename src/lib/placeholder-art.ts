/**
 * Deterministic placeholder art: a tiny seeded PRNG (no dependency) so the same
 * slug always yields the same gig-poster composition, at build time and in the
 * browser alike.
 */

export type Palette = "A" | "B" | "C";

/** FNV-1a 32-bit hash. */
export function hashString(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/** mulberry32 PRNG → floats in [0, 1). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The salt is chosen so the approved mockups hold: tower-defense → A,
// amp-catch → B, your-next-game → C. Any other slug gets a stable palette.
const SALT = "obr:16:";

export function paletteFor(slug: string): Palette {
  return (["A", "B", "C"] as const)[hashString(SALT + slug) % 3] ?? "A";
}

export function rngFor(slug: string): () => number {
  return mulberry32(hashString(`${SALT}rng:${slug}`));
}

/** Split a title into up to `maxLines` balanced lines of whole words. */
export function titleLines(title: string, maxLines = 2): string[] {
  const words = title.toUpperCase().split(/\s+/).filter(Boolean);
  if (words.length <= 1) return words;
  if (words.length <= maxLines) return words;
  const total = words.join(" ").length;
  const target = total / maxLines;
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (current && next.length > target && lines.length < maxLines - 1) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}

import { paletteFor, rngFor, titleLines, type Palette } from "@/lib/placeholder-art";

const C = {
  bg: "#101010",
  text: "#F4F1EA",
  muted: "#9A968E",
  orange: "#FF5A1F",
  lime: "#B7F34A",
};

const W = 800;
const H = 500;
const DISPLAY = "var(--font-display)";
/** Rough advance of an uppercase glyph in the condensed display face, in em. */
const GLYPH_EM = 0.47;

function fitSize(lines: string[], maxWidth: number, maxSize: number): number {
  const longest = Math.max(...lines.map((l) => l.length), 1);
  return Math.min(maxSize, maxWidth / (longest * GLYPH_EM));
}

interface Props {
  slug: string;
  title: string;
  /** Accessible name. Omit when the art is decorative (title shown nearby). */
  label?: string;
  /** Hide the title text (e.g. tiny thumbnails). */
  hideTitle?: boolean;
  palette?: Palette;
  className?: string;
}

/**
 * Generated gig-poster art for games without a cover (and for missing or broken
 * images). Deterministic: seeded from the slug. Pure SVG, no client JS.
 */
export function PlaceholderArt({ slug, title, label, hideTitle, palette, className }: Props) {
  const p = palette ?? paletteFor(slug);
  const r = rngFor(slug);
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true as const };

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      className={className ?? "block h-full w-full"}
      xmlns="http://www.w3.org/2000/svg"
      {...a11y}
    >
      {p === "A" && <PaletteA r={r} title={title} hideTitle={hideTitle} />}
      {p === "B" && <PaletteB r={r} title={title} hideTitle={hideTitle} />}
      {p === "C" && <PaletteC r={r} title={title} hideTitle={hideTitle} />}
    </svg>
  );
}

type PartProps = { r: () => number; title: string; hideTitle?: boolean };

/** A: orange ground, black disc with a lime diamond, black stripes, lime corner. */
function PaletteA({ r, title, hideTitle }: PartProps) {
  const cx = 600 + r() * 30;
  const cy = 255 + r() * 30;
  const rad = 185 + r() * 20;
  const rot = -(2 + r() * 3);
  const stripes = 4 + Math.floor(r() * 3);
  const lines = titleLines(title, 2);
  const size = fitSize(lines, 470, 150);
  return (
    <>
      <rect width={W} height={H} fill={C.orange} />
      <circle cx={cx} cy={cy} r={rad} fill={C.bg} />
      <circle cx={cx} cy={cy} r={rad * 0.5} fill="none" stroke={C.orange} strokeWidth={4} strokeDasharray="10 12" />
      <rect x={cx - 38} y={cy - 38} width={76} height={76} fill={C.lime} transform={`rotate(45 ${cx} ${cy})`} />
      <g stroke={C.bg} strokeWidth={16}>
        {Array.from({ length: stripes }, (_, i) => (
          <line key={i} x1={-20 + i * 42} y1={H + 20} x2={170 + i * 42} y2={H - 190} />
        ))}
      </g>
      <polygon points={`${W},${H - 150 - r() * 40} ${W},${H} ${W - 210 - r() * 40},${H}`} fill={C.lime} />
      <g stroke={C.bg} strokeWidth={4}>
        <line x1={W - 52} y1={34} x2={W - 52} y2={66} />
        <line x1={W - 68} y1={50} x2={W - 36} y2={50} />
      </g>
      {!hideTitle && (
        <g transform={`rotate(${rot} 40 40)`} fontFamily={DISPLAY} fontWeight={900} fontSize={size} letterSpacing={-1}>
          {lines.map((line, i) => (
            <g key={i}>
              {/* hard offset shadow, then the poster type on top */}
              <text x={46} y={46 + size * 0.82 * (i + 1)} fill={C.bg}>
                {line}
              </text>
              <text x={40} y={40 + size * 0.82 * (i + 1)} fill={C.text}>
                {line}
              </text>
            </g>
          ))}
        </g>
      )}
    </>
  );
}

/** B: black ground, lime rings, orange square, grey title across the corner. */
function PaletteB({ r, title, hideTitle }: PartProps) {
  const ringX = 120 + r() * 80;
  const sqRot = 12 + r() * 14;
  const sqX = 520 + r() * 60;
  const lines = titleLines(title, 1);
  const size = fitSize(lines, 520, 170);
  const rot = -(4 + r() * 4);
  return (
    <>
      <rect width={W} height={H} fill={C.bg} />
      <g fill="none" stroke={C.lime} strokeWidth={5} opacity={0.75}>
        {[90, 170, 250, 330].map((rad) => (
          <circle key={rad} cx={ringX} cy={H + 40} r={rad} />
        ))}
      </g>
      <rect x={sqX} y={40} width={170} height={170} fill={C.orange} transform={`rotate(${sqRot} ${sqX + 85} 125)`} />
      <g fill={C.text}>
        {[0, 1, 2].map((col) =>
          [0, 1].map((row) => <rect key={`${col}-${row}`} x={W - 150 + col * 42} y={40 + row * 36} width={14} height={14} />),
        )}
      </g>
      {!hideTitle && (
        <text
          x={W - 20}
          y={H - 70}
          textAnchor="end"
          transform={`rotate(${rot} ${W - 20} ${H - 70})`}
          fill={C.text}
          fillOpacity={0.62}
          fontFamily={DISPLAY}
          fontWeight={900}
          fontSize={size}
          letterSpacing={-1}
        >
          {lines[0]}
        </text>
      )}
    </>
  );
}

/** C: lime ground, black bars, orange semicircle, title on a black band. */
function PaletteC({ r, title, hideTitle }: PartProps) {
  const barX = 260 + r() * 80;
  const rot = -(2 + r() * 3);
  const lines = titleLines(title, 1);
  const size = fitSize(lines, 560, 110);
  return (
    <>
      <rect width={W} height={H} fill={C.lime} />
      <rect x={barX} y={0} width={34} height={H} fill={C.bg} />
      <rect x={barX + 60} y={0} width={10} height={H} fill={C.bg} />
      <circle cx={W - 80 - r() * 40} cy={H + 10} r={180} fill={C.orange} />
      <polygon points={`${W - 160},${40} ${W - 60},${40} ${W - 110},${130}`} fill={C.bg} />
      <g fill={C.bg}>
        {[0, 1, 2, 3, 4].map((col) =>
          [0, 1, 2].map((row) => <circle key={`${col}-${row}`} cx={50 + col * 40} cy={50 + row * 40} r={5} />),
        )}
      </g>
      {!hideTitle && (
        <g transform={`rotate(${rot} ${W / 2} ${H / 2 + 60})`}>
          <rect x={20} y={H / 2 + 60 - size * 0.72} width={W - 40} height={size * 0.98} fill={C.bg} />
          <text
            x={46}
            y={H / 2 + 60 + size * 0.06}
            fill={C.lime}
            fontFamily={DISPLAY}
            fontWeight={900}
            fontSize={size}
            letterSpacing={-1}
          >
            {lines[0]}
          </text>
        </g>
      )}
    </>
  );
}

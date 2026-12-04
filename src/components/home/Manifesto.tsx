/** Studio principles: written as values, not facts. */
export const PRINCIPLES = [
  { title: "Original or nothing", body: "Every game starts from an idea of our own." },
  { title: "Fun is the only rule", body: "If it isn't fun to play, it doesn't ship." },
  { title: "Play it here", body: "Straight in your browser. No installs, no trackers." },
  { title: "Handmade, done right", body: "Rough edges in the look. None in the controls." },
] as const;

export function Manifesto({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const Sub = headingLevel === 2 ? "h3" : "h4";
  return (
    <div className="relative border-2 border-text p-6 pt-10 sm:p-10 sm:pt-12">
      <span className="tape absolute -top-3.5 left-6">Manifesto</span>
      <Heading className="text-d2 leading-[0.88]">
        We make games <span className="block text-accent">our way.</span>
      </Heading>
      <ol className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2" role="list">
        {PRINCIPLES.map((p, i) => (
          <li key={p.title} className="reveal border-b border-line pb-5" style={{ ["--i" as string]: i }}>
            <span aria-hidden="true" className="label-sm text-accent">
              {String(i + 1).padStart(2, "0")}
            </span>
            <Sub className="mt-2 text-[26px] leading-[0.95]">{p.title}</Sub>
            <p className="mt-2 text-[15px] leading-snug text-muted">{p.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

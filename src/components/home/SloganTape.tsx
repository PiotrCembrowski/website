const WORDS = ["Independent minds", "Original games", "No rules but fun"];

function Track() {
  return (
    <div className="marquee-track items-center" aria-hidden="true">
      {Array.from({ length: 3 }).flatMap((_, r) =>
        WORDS.map((w) => (
          <span key={`${r}-${w}`} className="flex items-center">
            <span className="px-5 font-display text-[clamp(24px,3vw,36px)] font-black uppercase">{w}</span>
            <span className="font-display text-[clamp(24px,3vw,36px)] font-black">✕</span>
          </span>
        )),
      )}
    </div>
  );
}

/** Decorative scrolling slogan band. The slogan is also in the footer as real text. */
export function SloganTape() {
  return (
    // Outer box clips the rotated, over-wide band so the page never scrolls sideways.
    <div aria-hidden="true" className="relative z-10 overflow-hidden py-5">
      <div className="-mx-4 -rotate-[1.6deg] bg-accent-2 py-2 text-ink">
        <div className="marquee">
          <Track />
          <Track />
        </div>
      </div>
    </div>
  );
}

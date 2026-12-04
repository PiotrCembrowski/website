import Link from "next/link";
import { site } from "@/config/site";

export function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-3 no-underline" aria-label={`${site.name} — home`}>
      <span
        aria-hidden="true"
        className="flex h-9 w-9 -rotate-3 items-center justify-center bg-accent font-display text-[17px] font-black leading-none text-ink transition-transform duration-200 group-hover:rotate-0"
      >
        {site.shortName}
      </span>
      <span aria-hidden="true" className="font-display text-[17px] font-black uppercase leading-[0.9] tracking-[0.01em]">
        Original Bedroom
        <br />
        Rockers
      </span>
    </Link>
  );
}

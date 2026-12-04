import Link from "next/link";
import { configuredSocials, nav, site } from "@/config/site";

export function Footer() {
  const socials = configuredSocials();
  const year = new Date().getFullYear();
  const [a, b, c] = site.sloganParts;

  return (
    <footer className="relative overflow-hidden border-t-2 border-line-strong">
      <div className="container-site pt-16 pb-6 md:pt-20">
        <div className="grid gap-12 md:grid-cols-[1.5fr_1fr_1fr]">
          <p className="max-w-[16ch] font-display text-d2 font-black leading-[0.92]">
            {a} {b} <span className="text-accent-2">{c}</span>
          </p>

          <div>
            <h2 className="label-sm mb-4 font-body text-muted">Site</h2>
            <ul className="space-y-1">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="inline-flex min-h-11 items-center font-bold no-underline hover:text-accent">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            {socials.length > 0 && (
              <>
                <h2 className="label-sm mt-8 mb-4 font-body text-muted">Follow</h2>
                <ul className="space-y-1">
                  {socials.map((s) => (
                    <li key={s.key}>
                      <a
                        href={s.url}
                        rel="me noopener"
                        className="inline-flex min-h-11 items-center font-bold no-underline hover:text-accent"
                      >
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>

          <div>
            <h2 className="label-sm mb-4 font-body text-muted">Legal</h2>
            <ul className="space-y-3 text-[15px] text-muted">
              <li>
                {site.legal.privacy ? (
                  <Link href={site.legal.privacy} className="text-text hover:text-accent">
                    Privacy policy
                  </Link>
                ) : (
                  <>Privacy policy · coming soon</>
                )}
              </li>
              <li>
                {site.legal.notice ? (
                  <Link href={site.legal.notice} className="text-text hover:text-accent">
                    Legal notice
                  </Link>
                ) : (
                  <>Legal notice · coming soon</>
                )}
              </li>
            </ul>
          </div>
        </div>

        <p
          aria-hidden="true"
          className="outline-text mt-14 font-display text-[clamp(56px,13vw,180px)] font-black uppercase leading-[0.85] whitespace-nowrap select-none"
        >
          Bedroom Rockers
        </p>

        <div className="mt-8 flex flex-col gap-2 border-t border-line pt-6 text-[13px] text-muted sm:flex-row sm:justify-between">
          <p>
            © {year} {site.name}
          </p>
          <p>Built in-house. Played in your browser.</p>
        </div>
      </div>
    </footer>
  );
}

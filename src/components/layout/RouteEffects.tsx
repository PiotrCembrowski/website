"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Client-side route-change effects (no UI):
 * 1. Moves focus to the page's <h1> after client navigation so screen-reader
 *    and keyboard users land on the new content (not on first load).
 * 2. Reveal-on-scroll: one IntersectionObserver for every `.reveal` element.
 *    Elements only start hidden once `html.js` is set (see layout), so content
 *    is visible without JavaScript; reduced motion is handled in CSS.
 */
export function RouteEffects() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    // Tells the inline <head> script that JS is alive (see layout.tsx).
    document.documentElement.setAttribute("data-hydrated", "");
    if (first.current) {
      first.current = false;
    } else {
      const h1 = document.querySelector<HTMLElement>("main h1");
      if (h1) {
        if (!h1.hasAttribute("tabindex")) h1.setAttribute("tabindex", "-1");
        h1.setAttribute("data-route-focus", "");
        h1.focus({ preventScroll: true });
      }
    }

    const els = Array.from(document.querySelectorAll<HTMLElement>(".reveal:not(.is-visible)"));
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  return null;
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { nav } from "@/config/site";

function currentFor(pathname: string, href: string): "page" | "true" | undefined {
  if (pathname === href) return "page";
  if (pathname.startsWith(`${href}/`)) return "true";
  return undefined;
}

/** Desktop links + mobile menu (focus trap, Esc to close, focus returns to toggle). */
export function SiteNav() {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const close = useCallback((returnFocus = true) => {
    setOpen(false);
    if (returnFocus) requestAnimationFrame(() => toggleRef.current?.focus());
  }, []);

  // Close when the route changes (link inside the menu was followed).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    if (open) setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const focusables = () =>
      Array.from(panel?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? []);
    focusables()[0]?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      const toggle = toggleRef.current;
      const all = toggle ? [toggle, ...items] : items;
      const first = all[0];
      const last = all[all.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, close]);

  return (
    <nav aria-label="Main">
      {/* Desktop */}
      <ul className="hidden items-center gap-8 md:flex">
        {nav.map((item) => {
          const current = currentFor(pathname, item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={current}
                className={`label relative inline-flex min-h-11 items-center no-underline transition-colors hover:text-accent ${
                  current ? "text-text after:absolute after:inset-x-0 after:bottom-1 after:h-[3px] after:bg-accent" : "text-text"
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>

      {/* Mobile */}
      <button
        ref={toggleRef}
        type="button"
        className="relative z-50 inline-flex h-11 w-11 items-center justify-center md:hidden"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => (open ? close() : setOpen(true))}
      >
        {open ? <X aria-hidden="true" size={26} /> : <Menu aria-hidden="true" size={26} />}
      </button>
      <div
        id="mobile-menu"
        ref={panelRef}
        hidden={!open}
        className="fixed inset-0 z-40 bg-bg pt-[88px] md:hidden"
      >
        <ul className="container-site flex flex-col gap-2">
          {nav.map((item, i) => {
            const current = currentFor(pathname, item.href);
            return (
              <li key={item.href} className="rise" style={{ ["--i" as string]: i }}>
                <Link
                  href={item.href}
                  aria-current={current}
                  onClick={() => close(false)}
                  className={`block py-2 font-display text-[64px] font-black uppercase leading-none no-underline ${
                    current ? "text-accent" : "text-text"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}

"use client";

import { useSearchParams } from "next/navigation";
import { useId, useMemo, useState, type ReactNode } from "react";
import { Search, X } from "lucide-react";
import { matchesQuery } from "@/lib/game-utils";

export interface LibraryEntry {
  slug: string;
  /** slugify(genre) */
  genre: string;
  /** Lower-cased title + tagline + tags. */
  haystack: string;
  /** Server-rendered card. */
  node: ReactNode;
}

export interface GenreChip {
  slug: string;
  label: string;
}

interface ViewProps {
  entries: LibraryEntry[];
  genres: GenreChip[];
  genre: string;
  query: string;
  onChange?: (next: { genre?: string; query?: string }) => void;
}

/**
 * Filter chips + search + grid. Presentational: also used as the Suspense
 * fallback, which renders every game so the static HTML lists the whole
 * library and works without JavaScript.
 */
export function LibraryView({ entries, genres, genre, query, onChange }: ViewProps) {
  const searchId = useId();
  const validGenre = genres.some((g) => g.slug === genre) ? genre : "";
  const visible = useMemo(
    () => entries.filter((e) => (!validGenre || e.genre === validGenre) && matchesQuery(e.haystack, query)),
    [entries, validGenre, query],
  );
  const filtered = Boolean(validGenre || query.trim());
  const countText = `${visible.length} ${visible.length === 1 ? "game" : "games"}`;

  const clear = () => onChange?.({ genre: "", query: "" });

  return (
    <>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div role="group" aria-label="Filter by genre" className="flex flex-wrap gap-2">
          {[{ slug: "", label: "All" }, ...genres].map((g) => {
            const pressed = validGenre === g.slug;
            return (
              <button
                key={g.slug || "all"}
                type="button"
                aria-pressed={pressed}
                onClick={() => onChange?.({ genre: g.slug })}
                className={`label inline-flex min-h-11 items-center px-4 transition-colors ${
                  pressed ? "bg-text text-ink" : "text-text shadow-[inset_0_0_0_2px_var(--color-line-strong)] hover:shadow-[inset_0_0_0_2px_var(--color-text)]"
                }`}
              >
                {g.label}
              </button>
            );
          })}
        </div>

        <div className="w-full lg:max-w-sm">
          <label htmlFor={searchId} className="label-sm mb-2 block text-muted">
            Search games
          </label>
          <div className="relative">
            <Search aria-hidden="true" size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
            <input
              id={searchId}
              type="search"
              value={query}
              onChange={(e) => onChange?.({ query: e.target.value })}
              placeholder="Title, tagline or tag"
              autoComplete="off"
              spellCheck={false}
              className="min-h-12 w-full border-2 border-text bg-bg py-2 pr-4 pl-11 text-[16px] text-text placeholder:text-muted focus-visible:outline-accent-2"
            />
          </div>
        </div>
      </div>

      <div className="mt-6 flex min-h-11 flex-wrap items-center gap-x-3 border-b-2 border-line-strong pb-4">
        <p className="label text-text" aria-live="polite" aria-atomic="true">
          {filtered ? `${countText} found` : countText}
        </p>
        {filtered && (
          <button type="button" onClick={clear} className="label inline-flex min-h-11 items-center gap-1 text-accent underline underline-offset-4">
            <X aria-hidden="true" size={14} strokeWidth={3} /> Clear filters
          </button>
        )}
      </div>

      {visible.length > 0 ? (
        <ul role="list" className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((e) => (
            <li key={e.slug}>{e.node}</li>
          ))}
        </ul>
      ) : (
        <div className="mt-8 border-2 border-dashed border-line-strong px-6 py-14 text-center">
          <p className="font-display text-d3 font-black uppercase">No games match.</p>
          <p className="mt-3 text-muted">Try another genre or a shorter search.</p>
          <button type="button" onClick={clear} className="btn btn-secondary mt-6">
            Clear filters
          </button>
        </div>
      )}
    </>
  );
}

/**
 * Interactive library. Filter state lives in the query string
 * (`?genre=strategy&q=tower`), so it survives reloads and can be shared. URL
 * updates use `history.replaceState`, which Next.js syncs with useSearchParams
 * without a navigation or a scroll jump.
 */
export function LibraryFilters({ entries, genres }: { entries: LibraryEntry[]; genres: GenreChip[] }) {
  const params = useSearchParams();
  const [genre, setGenre] = useState(() => params?.get("genre") ?? "");
  const [query, setQuery] = useState(() => params?.get("q") ?? "");

  const sync = (nextGenre: string, nextQuery: string) => {
    const url = new URL(window.location.href);
    if (nextGenre) url.searchParams.set("genre", nextGenre);
    else url.searchParams.delete("genre");
    if (nextQuery.trim()) url.searchParams.set("q", nextQuery);
    else url.searchParams.delete("q");
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  };

  return (
    <LibraryView
      entries={entries}
      genres={genres}
      genre={genre}
      query={query}
      onChange={(next) => {
        const g = next.genre ?? genre;
        const q = next.query ?? query;
        setGenre(g);
        setQuery(q);
        sync(g, q);
      }}
    />
  );
}

/**
 * Studio announcements, newest first. The homepage "Latest announcements"
 * section is hidden while this list is empty. Never invent news.
 */
export interface NewsItem {
  /** Unique id, kebab-case. */
  id: string;
  /** ISO date (YYYY-MM-DD). */
  date: string;
  title: string;
  /** One or two sentences. */
  body: string;
  /** Optional link: an internal path ("/games/…") or an absolute URL. */
  href?: string;
}

export const news: NewsItem[] = [];

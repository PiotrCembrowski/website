import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page doesn't exist. Head back to the games.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <section className="container-site relative py-20 md:py-28">
      <p className="label mb-6 flex items-center gap-3 text-muted">
        <span aria-hidden="true" className="h-2.5 w-2.5 bg-accent" />
        Error 404
      </p>
      <p aria-hidden="true" className="wordmark wordmark-outline select-none">
        404
      </p>
      <h1 className="mt-6 max-w-[14ch] text-d1">
        Off the <span className="bg-accent-2 px-2 text-ink">setlist.</span>
      </h1>
      <p className="measure mt-6 text-muted">
        This page doesn&apos;t exist, or it moved. The games are still where they always are.
      </p>
      <div className="mt-10 flex flex-wrap gap-4">
        <Link href="/games" className="btn btn-primary">
          Browse all games <ArrowRight aria-hidden="true" size={16} strokeWidth={3} />
        </Link>
        <Link href="/" className="btn btn-secondary">
          Back to home
        </Link>
      </div>
    </section>
  );
}

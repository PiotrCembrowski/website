import type { Metadata, Viewport } from "next";
import { Archivo, Big_Shoulders } from "next/font/google";
import { ViewTransition } from "react";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { site } from "@/config/site";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { RouteEffects } from "@/components/layout/RouteEffects";

// Display face: condensed poster type, used at 900 for big uppercase headlines.
// Downloaded at build time and self-hosted by next/font (no Google requests
// from visitors). Only the display face is preloaded, and only its `latin`
// file: next/font keeps every subset's @font-face (latin-ext included, for
// Polish), and `subsets` only selects what is preloaded. latin-ext glyphs load
// on demand through unicode-range.
const display = Big_Shoulders({
  subsets: ["latin"],
  weight: "variable",
  axes: ["opsz"],
  display: "swap",
  variable: "--font-big-shoulders",
  preload: true,
  // next/font has no metric overrides for this family; use a plain stack.
  adjustFontFallback: false,
  fallback: ["Arial Narrow", "Helvetica Neue", "Arial", "sans-serif"],
});

const body = Archivo({
  subsets: ["latin", "latin-ext"],
  weight: "variable",
  display: "swap",
  variable: "--font-archivo",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(site.siteUrl),
  title: {
    default: `${site.name} — Independent game studio`,
    template: `%s — ${site.name}`,
  },
  description: site.slogan,
  applicationName: site.name,
  openGraph: {
    siteName: site.name,
    type: "website",
    locale: "en_GB",
    images: [{ url: site.ogImage.src, width: site.ogImage.width, height: site.ogImage.height, alt: site.ogImage.alt }],
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#101010",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

// Runs before first paint: marks JS as available so reveal animations may hide
// content. If the app never hydrates (script blocked or failed), the class is
// removed again after 4 s so nothing stays hidden.
const jsFlagScript = `(function(d){d.classList.add('js');setTimeout(function(){if(!d.hasAttribute('data-hydrated'))d.classList.remove('js')},4000)})(document.documentElement)`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: jsFlagScript }} />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Header />
        <ViewTransition>
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
        </ViewTransition>
        <Footer />
        <div className="grain" aria-hidden="true" />
        <RouteEffects />
        {/* Vercel Web Analytics (cookieless). Its script is served from this
            site's own /_vercel/insights/ path, which only exists on Vercel, so
            it renders only in builds made there (Vercel sets VERCEL=1). */}
        {process.env.VERCEL === "1" && <Analytics />}
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Newsreader } from "next/font/google";
import { AsciiField } from "@/components/ascii/field";
import { RevealManager } from "@/components/reveal";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "@/lib/site";
import "./globals.css";

/* Plex Mono carries the whole site; Newsreader is kept only for the hadith. */
const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["italic"],
  weight: ["300"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s — Arafat Hossain",
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
    siteName: "thearft",
    type: "website",
    locale: "en",
    // TODO(Arafat): on-brand OG image pending design + approval (CLAUDE.md §9)
  },
  twitter: {
    card: "summary",
  },
};

export const viewport: Viewport = {
  themeColor: "#0D1114",
  colorScheme: "dark",
};

/* Before first paint: mark JS present (reveal styles apply only under
   html.js), and reveal everything after 1.8s if hydration never arrives. */
const bootstrap =
  "(function(){var d=document.documentElement;d.classList.add('js');" +
  "setTimeout(function(){if(!d.classList.contains('io-live'))" +
  "d.classList.add('reveal-all');},1800);})();";

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plexMono.variable} ${newsreader.variable}`}
    >
      <body className="bg-bg font-body text-fg antialiased">
        <script dangerouslySetInnerHTML={{ __html: bootstrap }} />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-100 focus:bg-accent focus:px-4 focus:py-2 focus:font-label focus:text-xs focus:tracking-label focus:text-on-accent"
        >
          SKIP TO CONTENT
        </a>
        <SiteNav />
        <main id="main">{children}</main>
        <SiteFooter />
        <RevealManager />
        <AsciiField />
      </body>
    </html>
  );
}

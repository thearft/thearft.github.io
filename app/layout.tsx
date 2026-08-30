import type { Metadata, Viewport } from "next";
import {
  Geist,
  Geist_Mono,
  IBM_Plex_Mono,
  Newsreader,
  Pixelify_Sans,
  Press_Start_2P,
} from "next/font/google";
import { RevealManager } from "@/components/reveal";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { SkinSwitcher } from "@/components/skin-switcher";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "@/lib/site";
import { DEFAULT_SKIN, SKIN_STORAGE_KEY } from "@/lib/skins";
import "./globals.css";

/* ——— INSTRUMENT (the default skin) — preloaded ——— */
const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  display: "swap",
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

/* ——— CYBER and PIXEL — not preloaded. The @font-face rules ship, but the
   browser only fetches these faces once a skin that uses them is active, so
   a first visit on the default skin pays nothing for them. ——— */
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const pixelify = Pixelify_Sans({
  variable: "--font-pixelify",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const pressStart = Press_Start_2P({
  variable: "--font-press-start",
  subsets: ["latin"],
  weight: "400",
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

/* No-flash bootstrap, before first paint:
   1. mark JS present (reveal styles apply only under html.js);
   2. restore the stored skin onto <html data-skin>, so a returning visitor
      never sees the default skin flash past;
   3. reveal everything after 1.8s if hydration never arrives, so content
      can never stay hidden. */
const bootstrap =
  "(function(){var d=document.documentElement;d.classList.add('js');" +
  `try{var s=localStorage.getItem('${SKIN_STORAGE_KEY}');` +
  "if(s==='instrument'||s==='cyber'||s==='pixel')d.dataset.skin=s;}catch(e){}" +
  "setTimeout(function(){if(!d.classList.contains('io-live'))" +
  "d.classList.add('reveal-all');},1800);})();";

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-skin={DEFAULT_SKIN}
      className={`${newsreader.variable} ${geistSans.variable} ${plexMono.variable} ${geistMono.variable} ${pixelify.variable} ${pressStart.variable}`}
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
        <SkinSwitcher />
      </body>
    </html>
  );
}

> **Superseded (2026-12-12):** the site now ships one skin, ASCII — see `docs/superpowers/specs/2026-12-12-ascii-skin-design.md`. This document records the retired three-skin direction.

# Design reference

The site ships **three skins**. One set of semantic tokens, three sets of values;
the live skin is the `data-skin` attribute on `<html>` and nothing else.

| File | What it is | Imported |
|---|---|---|
| `thearft-three-skins.dc.html` | **Current.** The three-skin system, in Claude Design's native `.dc.html` format. | 2026-08-30 from [project `d3f7f426`](https://claude.ai/design/p/d3f7f426-6296-4ec8-829d-980577d763da?file=thearft+-+Three+Skins.dc.html) ("Portfolio theme switcher design") |
| `thearft-homepage.dc.html` | Superseded. The original single-skin homepage handoff; kept because SKIN 01 is its direct descendant. | 2026-07-03 from [project `cb7eeb27`](https://claude.ai/design/p/cb7eeb27-bc0c-4a7d-adb8-56bbc5a5efca?file=thearft+Homepage.dc.html) |

These are the **visual direction** (CLAUDE.md §7). Content, rules, copy, and stack are
governed by CLAUDE.md. The design's `support.js` / `sc-if` / `DCLogic` blocks are
design-tool runtime and are deliberately not part of the site — their behaviour is
reimplemented in `components/skin-switcher.tsx`.

---

## The three skins

| | **01 INSTRUMENT** (default) | **02 CYBER** | **03 PIXEL** |
|---|---|---|---|
| Idea | Precision instrument. Ice + copper on cold charcoal — refrigerant and pipework. | Terminal / HUD. Cyan + magenta on near-black, grid underlay, scanlines. | 16-bit shopfront. Cream + orange on slate, 3px slabs, hard shadows. |
| Background | `#0D1114` | `#06070C` | `#0E1216` |
| Primary accent | `#A9D8E6` ice | `#00E5FF` cyan | `#6FC8DE` cyan |
| Secondary accent | `#B87333` copper | `#FF2E88` magenta | `#D98A3F` orange |
| Third accent | — | `#F5FF57` yellow | `#7FB069` green (status) |
| Display face | Newsreader 300 | Geist Mono 500, uppercase | Pixelify Sans 600, uppercase |
| Body face | Geist | Geist Mono | Pixelify Sans |
| Label face | IBM Plex Mono | Geist Mono | Press Start 2P |
| Rule weight | 1px | 1px | 3px |
| Card shadow | inset hairline | none | `7px 7px 0` hard offset |
| Page width | 1360px | 1440px | 1240px |

The hadith epigraph is set in **Newsreader in all three skins** — the one typographic
constant. That is deliberate; it is the only religious text on the site.

## How the switch works

- **`data-skin` on `<html>`** is the single source of truth. Every token in
  `app/globals.css` is redefined under `html[data-skin="cyber"]` / `["pixel"]`.
- **The corner peel** (bottom-right, `components/skin-switcher.tsx`) cycles
  INSTRUMENT → CYBER → PIXEL. Keys `1` / `2` / `3` jump straight to one.
- **The glitch** — tear + sweep + `RESYNC` — runs 620ms, swapping the skin at 45%.
  Its keyframes live *outside* `@theme` on purpose: Tailwind only emits `@theme`
  keyframes that a used `--animate-*` references, and these are driven from inline
  styles, so inside `@theme` they were silently tree-shaken away.
- **Persistence** is `localStorage["thearft:skin"]`, replayed by the inline
  bootstrap in `app/layout.tsx` — the first script in `<body>`, before any content,
  so a returning visitor never sees the default skin flash past.
- **Reduced motion** switches instantly with no overlay, and kills the scanline drift.
- **Without JavaScript** the site renders fully in INSTRUMENT: the attribute is
  already in the static HTML, and `[data-reveal]` only hides under `html.js`.

## Writing skin-aware markup

Two mechanisms, both CSS-only — nothing re-renders on a switch:

- **`<Lex instrument="…" cyber="…" pixel="…" />`** (`components/skin.tsx`) for a
  string that changes dialect. All three ship in the HTML; CSS shows one and removes
  the rest from the a11y tree.
- **`data-only="cyber"`** (or `"instrument pixel"`) on any element, for whole blocks
  such as CYBER's IDENT and TELEMETRY rails. The element keeps its own `display`
  when active and is hidden otherwise.

**Body copy never varies.** `docs/copy/homepage.md` is the source (CLAUDE.md §4) and
all three skins carry it verbatim — confirmed with Arafat, 2026-08-30. Only chrome
(nav labels, section eyebrows, status words) speaks each skin's dialect.

## Accessibility

Every text token is verified WCAG AA (≥4.5:1) against the **lightest surface it can
land on** — page, card, panel or band — not just the page background. Three artboard
values failed and were lifted in-hue until they passed; each is marked `AA-LIFT` in
`app/globals.css`. Audited empirically over 6 pages × 3 skins × 2 widths: 0 failures.
Re-run that audit after any palette change.

## Non-negotiables for any redesign

From `CLAUDE.md` — a new visual direction does not override these:

- **Section order is the order of trust.** hero → receipts strip → short story →
  systems → values → two doors → personality → footer. Never reorder.
- **Two doors, suppliers first.** Door 01 keeps the solid accent fill and the first
  grid slot in every skin.
- **The receipts strip stays a stamped equipment nameplate** — the signature element.
  In PIXEL the slab breaks into separate stat boxes; it is still credentials-as-spec.
- **Copy is approved.** A redesign restyles it, never rewrites it.
- **Photographs are Arafat's only.** No stock, no generated images.
- **WCAG AA contrast is non-negotiable**, plus responsive to 360px, visible keyboard
  focus, and full `prefers-reduced-motion` support.

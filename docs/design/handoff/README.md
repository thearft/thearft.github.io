# Handoff — the site as it is now

Single-file HTML snapshots of the live design, for handing to a design tool.
A URL only shows pixels; these show the code.

| File | What it is | Images |
|---|---|---|
| `homepage-instrument.html` | The homepage, **SKIN 01 · INSTRUMENT** (the default) | embedded (opens offline) |
| `homepage-cyber.html` | The homepage, **SKIN 02 · CYBER** | embedded (opens offline) |
| `homepage-pixel.html` | The homepage, **SKIN 03 · PIXEL** | embedded (opens offline) |
| `photos.html` | `/photos`, INSTRUMENT | loaded from `thearft.github.io` |

Each file is one document: stylesheet inlined, fonts pulled from Google Fonts
(same six families as `next/font` uses, so nothing shifts), **no JavaScript**.

The site ships three skins behind one switcher, so one snapshot would only show a
third of the design — hence three homepage files. With the scripts stripped, each
renders whichever skin is pinned on `<html data-skin="…">`; that is the only
difference between them. The live skin switcher, its glitch transition, and the
keyboard shortcuts are JavaScript and are therefore *not* in these files — see
`../README.md` for how they behave.

`/story`, `/build` and `/services` are one-screen stubs on the same layout —
not worth a snapshot until they have real content.

Regenerate after any design change: `npm run handoff`.
`../thearft-three-skins.dc.html` is the source handoff from Claude Design, in its
own `.dc.html` format — still the best file to re-import if the tool wants it.

---

## Tokens

One semantic set, three sets of values. The skin is `data-skin` on `<html>`.

| Role | Token | INSTRUMENT | CYBER | PIXEL |
|---|---|---|---|---|
| Page background | `--color-bg` | `#0D1114` | `#06070C` | `#0E1216` |
| Card surface | `--color-surface` | `#0F1417` | `#0B0F18` | `#141C22` |
| Raised surface | `--color-surface-2` | `#141A1D` | `#0E1420` | `#1B242C` |
| Full-width band | `--color-band` | `#0B1013` | `#0D0810` | `#0B0F13` |
| Text on accent fills | `--color-on-accent` | `#0D1114` | `#06070C` | `#0E1216` |
| Primary text | `--color-fg` | `#EDEAE4` | `#F2F7FF` | `#F2E7D5` |
| Body text | `--color-body` | `#B9C2C6` | `#B4C4D8` | `#D8CDBA` |
| Secondary text | `--color-muted` | `#9AA5AA` | `#8FA0B6` | `#A9B4BC` |
| Small labels | `--color-dim` | `#78858A` ᴬᴬ | `#6C819A` ᴬᴬ | `#7E8D97` ᴬᴬ |
| Epigraph | `--color-quote` | `#C9D2D6` | `#F2F7FF` | `#F2E7D5` |
| **Primary accent** | `--color-accent` | `#A9D8E6` ice | `#00E5FF` cyan | `#6FC8DE` cyan |
| **Secondary accent** | `--color-accent-2` | `#B87333` copper | `#FF2E88` magenta | `#D98A3F` orange |
| Third accent | `--color-accent-3` | `#B87333` | `#F5FF57` | `#D98A3F` |
| "Running" status | `--color-ok` | `#A9D8E6` | `#00E5FF` | `#7FB069` |
| Hairlines | `--color-rule` | cream @10% | cyan @22% | `#2C3841` |
| Rule weight | `--rule-w` | 1px | 1px | 3px |

ᴬᴬ = lifted in-hue from the artboard value to reach WCAG AA against the lightest
surface it lands on. Every text token above passes ≥4.5:1; audited empirically
over 6 pages × 3 skins × 2 widths with 0 failures.

**Type:** INSTRUMENT — Newsreader / Geist / IBM Plex Mono. CYBER — Geist Mono
throughout. PIXEL — Pixelify Sans / Press Start 2P. The hadith epigraph is
Newsreader in **all three**. **Motion:** reveal is `translateY(14px) → 0`, 0.8s
`cubic-bezier(.22,1,.36,1)`, staggered; the skin switch is a 620ms tear/sweep/RESYNC
glitch. Both fully disabled under `prefers-reduced-motion`.

## Non-negotiables for any redesign

From `CLAUDE.md` — a new visual direction does not override these:

- **Section order is the order of trust.** hero → receipts strip → short story →
  systems → values → two doors → personality → footer. Never reorder.
- **Two doors, suppliers first.** The supplier CTA never sits below the
  services CTA, and keeps the solid accent fill in every skin.
- **The receipts strip stays a stamped equipment nameplate** — the signature
  element. Credentials presented as machine spec.
- **Copy is approved.** `docs/copy/homepage.md` is the source; a redesign
  restyles it, never rewrites it. All three skins carry it verbatim.
- **Photographs are Arafat's only.** No stock, no generated images.
- **WCAG AA contrast is non-negotiable**, plus responsive to 360px, visible
  keyboard focus, and full `prefers-reduced-motion` support.
- **Anti-cliché guardrails:** no glassmorphism, no particle backgrounds, no
  gradient-mesh hero blobs. Precision instrument, not portfolio toy — INSTRUMENT
  is the default skin and the one suppliers land on.

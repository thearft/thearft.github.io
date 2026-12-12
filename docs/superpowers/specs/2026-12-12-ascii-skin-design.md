# ASCII — the only skin

Approved by Arafat on 2026-12-12. The reference is the live mockup: https://claude.ai/artifact/G9QSbzJCv3DVsZUtWmGCip

## Intent
The ASCII look becomes the identity of the site. It is the "AI engineer" signature people remember. INSTRUMENT, CYBER and PIXEL are retired, and so is the switcher. Every element is drawn in characters. The one exception is Arafat's photographs, which stay real images.

## Goals
- **Same look on every route:** home, /story, /build, /services, /photos and 404 share one ASCII language.
- **Home hero:** a live, cursor-reactive ASCII background, ported from the mockup:
  - cold-air field
  - neural network with pulses
  - frozen-code crystal where the cursor rests
  - click shockwave
  - intro blow-in
- **Other pages:** a faint, static ASCII texture with no animation loop.
- **Headlines:** solid dot-matrix lettering drawn from `#`, with real text underneath.
  - The home H1 gets the full effect: decode on load, plus cursor brightening with a hex sparkle.
  - Page H1s elsewhere are static.
- **Buttons and doors:** frames such as `+--[ label --> ]--+`.
  - The supplier door comes first and has a solid ice fill.
  - Hover and focus invert the colours. Focus must be clearly visible.
- **Nav:** written as `[ STORY ]`.
- **Section rules:** written as `-- 02 / STORY -------`.
- **Cards, nameplate and footer:** drawn in box-drawing characters.
- **Body type:** IBM Plex Mono.
- **Photos:** keep the cold ice grade, inside ASCII frames like the mockup portrait.

## Non-goals
- No copy changes.
- No new pages or new content.

## Anti-goals
These would make the work a failure:
- illegible text
- hype or toy feel in sections that suppliers see
- motion that cannot be turned off
- anything that breaks the rules in CLAUDE.md §2

## Constraints (unchanged from CLAUDE.md)
- **Section order and doors:** home section order stays the same, and the supplier door stays first.
- **Copy:** approved copy is used verbatim. Display lettering may uppercase it visually, but the DOM keeps the original text.
- **Photos:** Arafat's photographs only.
- **Privacy blacklist:** still applies.
- **Hadith:** stays in Newsreader as real type, inside an ASCII frame. It is never drawn in characters and never restyled beyond that.
- **Accessibility:** WCAG AA. Keyboard focus must be visible. The site must be responsive down to 360px.
- **Reduced motion:** with prefers-reduced-motion, the hero shows one still frame and the DOM lettering.
- **Performance:**
  - Lighthouse ≥ 95.
  - The canvas is decorative (aria-hidden) and starts after first paint.
  - DPR is capped at 2.
  - The loop pauses when the tab is hidden or the hero is offscreen.
- **No new dependencies:** the engine is plain TypeScript inside a client component. IBM Plex Mono and Newsreader load via next/font.

## Approaches considered
1. **A fourth skin next to the other three:** rejected, because Arafat wants it to be the only one.
2. **Replace the skins with a single theme (picked):**
   - Delete the skin system (`lib/skins.ts`, `skin.tsx`, `skin-switcher.tsx`, the `data-skin` CSS).
   - Rewrite `globals.css` around ASCII tokens.
   - Restyle each component in place.
3. **Embed the mockup HTML as-is:** rejected. It is not static-export-friendly per route, and the copy would be duplicated.

## Decided how
- **Palette:** cold charcoal `#0D1114`, ice for the primary accent, copper for pulses and small marks, warm off-white text, steel gray for secondary text.
- **Frame helper:** an `<AsciiFrame>` component draws box borders with CSS. It uses mono characters built from repeating background or pseudo-element text, so frames stretch at any width. No hard-coded dash counts.
- **Dot-matrix component:** `<DotMatrix>` renders the 5×7 font to `#` rows. It takes a sr-only real-text sibling and wraps responsively, as in the mockup.
- **Engine:** `<AsciiField>`, a client-only canvas used on the home hero. It is ported from the mockup with obstacle masks via `data-solid` and `data-clear`.
- **CLAUDE.md §7:** rewritten so it describes the single ASCII skin, and the INSTRUMENT guardrails and three-skin text are removed. `docs/design/README.md` gets a note that it is superseded.

## Left to the builder
- Exact frame character choices per component.
- Texture density on inner pages.
- Spacing scale.
- Line breaks at mid widths.

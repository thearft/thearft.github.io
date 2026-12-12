# Flowing ASCII, everywhere

Approved by Arafat on 2026-12-13. This builds on `2026-12-12-ascii-skin-design.md`.

## Intent
The whole site should feel like the hero: alive, made of flowing characters, and "not normal". Text keeps its position and stays readable. Paragraphs stay in the real font, but they blend with the air behind them instead of sitting on solid blocks. Gaps get tighter.

## What Arafat decided
- **Hero layout:** the headline sits on the left at about 60% of the width, with the photo beside it, level with the headline. The paragraph and both doors go directly under the headline. Everything should fit in the first screen at 1440×900.
- **Paragraph text:** stays in the font, but blends with the flowing ASCII behind it.
- **Spacing:** less gap everywhere.
- **Coverage:** almost all text flows, including the nav and buttons, and all of it keeps its position.

## Design (my calls)
1. **One live field for the whole page.** A single fixed, full-viewport canvas sits behind all content on every route. It replaces the hero-only canvas.
   - The home hero gets the full-strength air.
   - Inner pages get thinner air at about half the density, so reading stays calm.
2. **Every text character is drawn by the field.**
   - It reads character positions from the real DOM text with `Range.getClientRects`. These are cached and refreshed on resize, font load and route change.
   - Under `.live`, DOM text turns `color: transparent`. It stays selectable, searchable and readable by screen readers.
   - Each character on the canvas:
     - decodes in through code glyphs the first time it scrolls into view (this replaces the fade-up reveal);
     - near the cursor, a small share of characters flicker to code and brighten, and the shape never moves more than 2px;
     - its colour is tinted by the local air density, slightly brighter where the air is thick, so the text visibly belongs to the flow.
3. **Air flows between the lines of text.** The mask is cut per line box with a soft feather, not per block, so the air moves between lines of paragraphs. Photos and the hadith remain solid holes.
4. **Big headlines get depth.**
   - The dot-matrix bitmap is re-sampled at finer characters (4×6px cells) and shaded by coverage on the ramp `" .:-=+*#%@"`.
   - A top-left light adds a bevel: heavier glyphs face the light, lighter glyphs sit in the shade.
   - The static `#` art stays as the fallback for no-JS and reduced motion.
5. **Buttons, nav and frames.**
   - Their edges become real character spans (not CSS pseudo-elements), so they flow like everything else.
   - Frame edges drift slightly with the air: a character occasionally shifts along its edge, but the box never moves.
6. **Exclusions:**
   - The hadith stays Newsreader DOM text, never canvas-drawn (`data-noflow`).
   - Images are not drawn by the field.
7. **Reduced motion and no-JS:** plain DOM text, the static dot-matrix art, and one still frame of air. No loop.
8. **Spacing:** section paddings are cut by about 40%, and the hero fits the first screen.

## Constraints (unchanged)
- Approved copy stays verbatim.
- The supplier door comes first, with the solid fill.
- Arafat's photos only.
- WCAG AA on the drawn colours (base colours = the existing tokens; tinting only brightens).
- Must work at 360px.
- No new dependencies.
- The loop pauses when the tab is hidden.

## Approaches considered
- **Per-element canvases:** rejected. Many contexts and no shared flow.
- **Animating DOM spans per character:** rejected. Thousands of nodes, layout thrash, and it breaks copy and search.
- **One global canvas drawing all text over transparent DOM text (picked):** a single flow, real text underneath, positions exact.

## Risks
- **Frame cost** with about 3k characters on screen. The cell grid is drawn from the atlas; text uses `fillText` batched by colour. Characters outside the viewport are skipped.

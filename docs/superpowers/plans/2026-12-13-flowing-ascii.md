# Flowing ASCII Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** One live ASCII field behind every page that draws all the text, with shaded-depth headlines, plus the new hero layout and tighter spacing.

**Architecture:**
- A fixed full-viewport canvas lives in `app/layout.tsx`.
- `components/ascii/field-engine.ts` is refactored to viewport coordinates. Air density comes from the route (hero vs inner).
- A text layer (`components/ascii/text-layer.ts`) caches character rects from the DOM and draws them on the canvas.
- Pure helpers in `lib/ascii/` are tested with `node --test`.

**Tech Stack:** Next 15 static export, TypeScript strict, Canvas 2D, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-13-flowing-ascii-design.md`

## Global Constraints
- Approved copy is verbatim.
- Door 01 comes first with the solid fill.
- The hadith carries `data-noflow`.
- No new dependencies.
- WCAG AA base colours.
- Reduced motion and no-JS show plain DOM text.

## Review Focus
1. **Selecting or copying text under `.live`:** the transparent DOM text must still select and copy.
2. **Scrolling quickly:** drawn text must not lag behind the DOM by more than one frame. Characters are drawn at their cached document position minus the current `scrollY`.
3. **Route change:** text rects are rebuilt and the old ones are dropped.
4. **Reveal and transform animations:** removed under `.live`, so cached rects stay true.
5. **Large pages (/photos):** characters outside the viewport are skipped. The cost per frame is bounded by the characters on screen.

---

### Task 1: Shaded headline sampler (pure)
**Files:** Create `lib/ascii/shade.ts`, `lib/ascii/shade.test.ts`

**Produces:** `shadeRows(rows: string[], src: {cw: number; lh: number}, dst: {cw: number; lh: number}): {cols: number; rows: number; v: Float32Array; light: Float32Array}`
- `v` is the box-blurred coverage in [0, 1] per fine cell.
- `light` is coverage minus coverage offset one source pixel down-right, clamped to [-1, 1]. Positive means the cell faces the light.

**Steps:**
- [ ] **Write the tests:**
  - An empty input gives all zeros.
  - A solid block has `v` ≈ 1 at its centre and lower `v` at its edge.
  - The top-left edge has `light > 0`, and the bottom-right edge has `light < 0`.
  - The dimensions equal `ceil(width·src.cw / dst.cw)` by `ceil(rows·src.lh / dst.lh)`.
- [ ] **Run** the tests and confirm FAIL.
- [ ] **Implement**, then confirm PASS.
- [ ] **Commit.**

### Task 2: One global field
**Files:**
- Modify: `components/ascii/field-engine.ts`, `components/ascii/field.tsx`, `app/layout.tsx`, `components/hero.tsx`

**Steps:**
- [ ] **Move the canvas:** it becomes `position: fixed; inset: 0; z-index: 0` in the layout. Remove it from the hero.
- [ ] **Coordinates:** the engine uses viewport coordinates. Masks come from `[data-solid]` and from text line rects (Task 3).
- [ ] **Air density:** `hero` mode applies when an element `[data-air="full"]` is in view; otherwise density is ×0.5.
- [ ] **Re-init** on the `pathname` change in `field.tsx`.
- [ ] **Verify:** lint, then a headless screenshot of `/` and `/story`.

### Task 3: Text layer
**Files:**
- Create: `components/ascii/text-layer.ts`
- Modify: `app/globals.css`, the engine

**Steps:**
- [ ] **Collect characters:** `collectChars(root: HTMLElement): FlowChar[]`, where `{ch, x, y, w, h, color, font, block}` are document coordinates.
  - Walk the text nodes under `body`, skipping `[data-noflow]`, `[aria-hidden] .dm-art`, sr-only nodes, `script` and `style`.
  - Get the per-character rect from a Range.
- [ ] **CSS:** `.live main, .live header, .live footer { color: transparent }`, scoped to text-bearing elements. `[data-noflow]` keeps its colour. Reveal styles are off under `.live`.
- [ ] **Draw each character:**
  - Decode-in when first seen.
  - Cursor flicker within 90px, at probability 0.3·e.
  - A ≤2px ripple.
  - The colour is tinted toward ice or white by the local air density.
- [ ] **Mask:** cut per line rect, with a feather of 0.35.
- [ ] **Verify:**
  - A headless screenshot at 1440 and 500.
  - Selecting text still works (`window.getSelection` returns the copy).

### Task 4: Depth headline, live edges, hero layout, spacing
**Files:**
- Modify: the engine, `components/cta.tsx` (edges as spans), `components/hero.tsx`, the section components' padding classes

**Steps:**
- [ ] **Shaded headline:** for `[data-dm-live]` and all `.dm` headlines under `.live`, draw `shadeRows` output on 4×6 cells with the ramp `" .:-=+*#%@"`. Colour by tone; light > 0.2 → white.
- [ ] **Button edges:** become `<span aria-hidden className="edge">` rows of `+---…` (no pseudo-elements).
- [ ] **Hero:** a two-column grid. The left column (~60%) holds the headline, paragraph and doors. The right column holds the photo frame, aligned to the headline top. It should fit 1440×900.
- [ ] **Spacing:** section vertical paddings are cut by about 40%.
- [ ] **Verify:**
  - Screenshots at 1440 and 500.
  - lint, test and build.
- [ ] **Commit.**

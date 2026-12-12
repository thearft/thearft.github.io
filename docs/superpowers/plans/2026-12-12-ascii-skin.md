# ASCII single-skin Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the three skins with one ASCII theme across every route. The home hero gets a live cursor-reactive ASCII background and dot-matrix headlines. Only the photographs stay real images.

**Architecture:**
- The skin system (`data-skin`, `[data-only]` branches, switcher, extra fonts) is deleted.
- `globals.css` is rewritten around one token set and a few ASCII primitives: frames, rules and buttons.
- Pure logic is plain TypeScript in `lib/ascii/` and tested with `node --test`: the dot-matrix font and layout, plus the noise.
- The canvas engine is one client component, ported from the mockup at `/tmp/claude-1000/s/636721347382/scratchpad/ascii/live/index.html`.

**Tech Stack:**
- Next.js 15 static export, TypeScript strict, Tailwind v4
- next/font: IBM Plex Mono and Newsreader
- Node 24 built-in test runner with type stripping, so no new dependencies

**Spec:** `docs/superpowers/specs/2026-12-12-ascii-skin-design.md`

## Global Constraints
- **No new dependencies.** Tests run with `node --test lib/ascii/*.test.ts`.
- **Copy:** approved copy from `docs/copy/homepage.md` is used verbatim in the DOM. Visual uppercase is done only by the dot-matrix renderer, and the real text stays as an sr-only sibling.
- **Home section order is unchanged:** hero → nameplate → story → systems → values → doors → personality → footer. The supplier door comes first, with a solid ice fill.
- **Hadith:** stays in Newsreader as real text, inside an ASCII frame.
- **Palette:**
  - bg `#0D1114`, fg warm off-white
  - steel `#AEB8BD` for secondary text
  - ice for the accent, copper for pulses and small marks
  - all text pairs must be AA at least 4.5:1
- **Responsive and accessible:** works at 360px, keyboard focus is visible (the inverted frame), and `prefers-reduced-motion` gets a still frame with no rAF loop.
- **Canvas:** `aria-hidden`, starts after hydration, DPR capped at 2. It pauses on `visibilitychange` and when the hero leaves the viewport (IntersectionObserver).
- **Done means:** `npm run lint` and `npm run build` pass, and the privacy-blacklist grep is clean.

## Review Focus
1. **Long words at 360px.** A dot-matrix word wider than the column ("OPPORTUNITY." at 360px) must shrink its scale or break safely, never overflow horizontally. This is tested in Task 2.
2. **Characters outside the font.** Digits, the em dash, `'`, `/` and `&` in page headlines must not crash or vanish. Unknown glyphs render as a 3-column gap and are tested in Task 2. Add the digits 0–9 to the font.
3. **Reduced motion and no JS.** The headline must still be readable through the plain real-text fallback (`html:not(.js)`). This is checked in Task 7 with a headless screenshot.
4. **Keyboard focus on ASCII buttons and nav.** Focus must be visible. Checked in Task 4 with a Tab screenshot.
5. **Resize and rotate.** The dot-matrix layout must rebuild on width change without leaking rAF loops. Checked in Task 6 by asserting that cleanup is called on unmount.

---

### Task 1: Remove the skin system and set the single token set

**Files:**
- Delete:
  - `lib/skins.ts`
  - `components/skin.tsx`
  - `components/skin-switcher.tsx`
- Modify:
  - `app/layout.tsx`
  - `app/globals.css`
  - every component using `data-only` or `<Skin>`: `short-story`, `section-heading`, `site-nav`, `site-footer`, `stub-page`, `hero`

**Steps:**
- [ ] **layout.tsx:**
  - Keep only `IBM_Plex_Mono` (`--font-plex-mono`, weights 400/500/600) and `Newsreader` (`--font-newsreader`).
  - Remove the `data-skin` attribute, `SkinSwitcher` and the localStorage part of the bootstrap. Keep the `js` class and the reveal-all fallback.
- [ ] **Components:** in each one, keep the INSTRUMENT branch's content (the copy) and delete the CYBER and PIXEL branches.
- [ ] **globals.css:**
  - Delete every `html[data-skin=…]` block and the `[data-only]` rules.
  - Define the tokens in `@theme`: `--color-bg`, `--color-fg`, `--color-steel`, `--color-ice`, `--color-copper`, `--color-on-accent`.
  - Set `--font-body: var(--font-plex-mono)` and `--font-serif: var(--font-newsreader)`.
- [ ] **Run:**
  - `grep -rn "data-skin\|data-only\|skins\"" app components lib` returns nothing.
  - `npm run lint && npm run build` passes.
- [ ] **Commit:** "refactor: one skin — drop instrument/cyber/pixel switcher"

### Task 2: Dot-matrix font and layout (pure)

**Files:**
- Create:
  - `lib/ascii/dotmatrix.ts`
  - `lib/ascii/dotmatrix.test.ts`

**Interfaces:**
- **Produces:**
  - `FONT: Record<string, string[]>`: 7 rows of `#`/`.` per glyph. It covers A–Z and 0–9, plus `. , ' - / & ? !` and space. Port the mockup's F5 map.
  - `type Cell = { r: number; c: number; on: boolean; edge: boolean }`
  - `layoutDotMatrix(text: string, cols: number, opts: { scale: 1 | 2; bold: boolean }): { rows: string[]; cells: Cell[]; scale: 1 | 2 }`
    - Uppercases the text.
    - Greedy word wrap.
    - When `scale: 2` doesn't fit the longest word, drops to scale 1. When scale 1 still doesn't fit, hard-breaks the word.
    - Unknown characters become a 3-column blank.

**Steps:**
- [ ] **Write the tests** in `dotmatrix.test.ts` (`node:test`, `node:assert`):
  - `"BRING IT BACK."` at cols 200 and scale 2: every row has length ≤ 200, the row count is a multiple of 7·2 plus gaps, and `scale === 2`.
  - `"OPPORTUNITY."` at cols 72 (360px / 5) with scale 2: `scale === 1` and every row length is ≤ 72.
  - A single 40-letter word at cols 30: every row length is ≤ 30 (hard break).
  - `"A—Z™"` does not throw, and the rows are non-empty.
  - `rows.join("")` contains only `#` and spaces.
  - `cells.filter(c => c.on).length` equals the count of `#`.
- [ ] **Run** `node --test lib/ascii/` and confirm the tests FAIL (module missing).
- [ ] **Implement** `layoutDotMatrix` by porting `buildArt()`'s wrap and grid logic from the mockup.
- [ ] **Run** `node --test lib/ascii/` and confirm they PASS.
- [ ] **Commit:** "feat: dot-matrix layout for ASCII headlines"

### Task 3: `<DotMatrix>` headline component

**Files:**
- Create: `components/ascii/dot-matrix.tsx` (client)

**Interfaces:**
- **Consumes:** `layoutDotMatrix`.
- **Produces:** `<DotMatrix as?: "h1"|"h2" blocks: { text: string; tone?: "fg"|"steel"|"ice"; scale?: 1|2 }[] className? />`.
  - It renders the real text in an sr-only span.
  - The art goes in an `aria-hidden` `<pre>`, laid out at 5px columns and 9px lines (Plex Mono 8.333px/9px).
  - It measures its width with a ResizeObserver and relayouts.
  - Without JS it shows the real text at display size: CSS `html:not(.js)`.
  - It exposes `data-clear` on the art box for the field's obstacle mask.

**Steps:**
- [ ] **Implement** the component and use it for each page H1: hero, `/story`, `/build`, `/services`, `/photos`, 404, and the stub page. Use the page's existing H1 copy verbatim.
- [ ] **Verify:**
  - `npm run build` passes.
  - Headless screenshots of `out/index.html` at widths 1440 and 500 (harness at `/tmp/claude-1000/s/636721347382/scratchpad/ascii/harness.html`) show readable lettering with no horizontal scrollbar.
- [ ] **Commit:** "feat: dot-matrix page headlines"

### Task 4: ASCII primitives — frame, rule, button, nav

**Files:**
- Create: `components/ascii/frame.tsx`
- Modify:
  - `app/globals.css` (primitives layer)
  - `components/cta.tsx`, `doors.tsx`, `section-heading.tsx`, `site-nav.tsx`

**Interfaces:**
- **Produces:**
  - `<AsciiFrame label?: string tone?: "steel"|"ice"|"copper" as?: keyof JSX.IntrinsicElements>`
    - Corners are `+` and edges are `-` and `|`, drawn as CSS pseudo-elements with `overflow:hidden` repeating strings. They stretch to any width with no hard-coded counts.
    - A label renders as `+--[ LABEL ]---`.
  - CSS classes:
    - `.a-btn`: frame `+--` … `-->`.
    - `.a-btn--solid`: ice fill and `on-accent` text.
    - `.a-rule`: `-- 02 / STORY ------`, filled to the full width.
- **Rules:**
  - `.a-btn:hover` and `.a-btn:focus-visible` invert fg and bg.
  - `:focus-visible` also adds a 2px ice outline offset by 3px.

**Steps:**
- [ ] **CTA and doors:** door 01 uses `.a-btn--solid` and door 02 `.a-btn`, in that order.
- [ ] **Nav:** links render as `[ STORY ]`, and the current page is ice.
- [ ] **Section headings:** use `.a-rule` with their existing numbers and labels.
- [ ] **Verify:**
  - `npm run build` passes.
  - A headless screenshot after focusing the first door with `?focus=.a-btn` (add a `focus` param to the harness) shows the inverted frame.
  - At width 500 the doors stack with no overflow.
- [ ] **Commit:** "feat: ASCII frames, rules, buttons and nav"

### Task 5: Restyle the sections

**Files:**
- Modify:
  - `components/nameplate.tsx`, keeping Arafat's uncommitted "PAPER" change
  - `systems.tsx`, `values.tsx`, `short-story.tsx`, `personality.tsx`, `status.tsx`
  - `cycle-band.tsx`, `macro-band.tsx`, `image-slot.tsx`, `site-footer.tsx`, `stub-page.tsx`
  - the pages under `app/*/page.tsx`

**Steps:**
- [ ] **Nameplate:** an `AsciiFrame` labelled `RATING PLATE`, with `o` rivets in the corners. The rows are mono `KEY ........ VALUE` dot leaders, with values in ice.
- [ ] **Systems cards:** each card is an `AsciiFrame`, with the status shown as `[ IN PRODUCTION ]` in copper.
- [ ] **Values:** the hadith is in an ice `AsciiFrame`, set in `font-serif` (Newsreader), with the text unchanged. The three pillars are framed in mono.
- [ ] **Photos:** `image-slot` and the photo bands wrap each `<img>` in an `AsciiFrame` labelled with its existing caption or alt. Keep the cold grade filter.
- [ ] **Footer:** a top `.a-rule`, with links as `[ LINKEDIN ]`.
- [ ] **Run** `npm run lint && npm run build`, then diff the rendered text against the previous build: `grep -o` on the h2 and p text in `out/index.html` before and after should give an identical set (copy unchanged).
- [ ] **Commit:** "feat: ASCII sections — nameplate, systems, values, photos, footer"

### Task 6: Live field engine on the home hero

**Files:**
- Create:
  - `lib/ascii/noise.ts`, `lib/ascii/noise.test.ts`
  - `components/ascii/field.tsx` (client)
- Modify: `components/hero.tsx`

**Interfaces:**
- **Produces:**
  - `simplex2(x: number, y: number): number` in [-1, 1], deterministic.
  - `<AsciiField />` fills its positioned parent, behind the content. It masks elements in the hero carrying `data-solid` or `data-clear`.
- **Engine:** port from the mockup.
  - The air ramp `" .'`-:;~=+*"`, drifting at −t·38 / −t·9.
  - The wake trail of 24 points.
  - The frozen-code crystal, melting at 0.35/s.
  - About 31 network nodes, each linked to its 2 nearest within 260px, with copper pulses.
  - The click shockwave, 520px/s, 34px wide, fading over 1.8s.
  - The intro blow-in at 900px/s.
  - Glyph atlas with 8×16 cells.
- **Home H1 effects:** handled by the field drawing the `DotMatrix` cells, as in the mockup. The `DotMatrix` art switches to `visibility:hidden` when the field is live (`.live` class on the hero).
  - Decode-in on load.
  - Near the cursor, letters brighten, get a hex sparkle with `CODE2 = "08BDE6F9AC5080DB"` at probability e·0.4, and ripple by 1.6px.

**Steps:**
- [ ] **Write `noise.test.ts`:**
  - Equal inputs give equal outputs.
  - 10k random samples all fall within [-1, 1].
  - Neighbours at 0.001 apart differ by less than 0.01.
- [ ] **Run** `node --test lib/ascii/` and confirm FAIL. **Implement** `noise.ts`, then confirm PASS.
- [ ] **Implement** `field.tsx`. The `useEffect` returns a cleanup that:
  - cancels rAF
  - disconnects the observers
  - removes the listeners

  Under reduced motion it draws one frame and never starts the loop.
- [ ] **Verify:**
  - `npm run build` passes.
  - A headless run with the harness `rx/ry` cursor and `snap` shows the air, network and crystal, and FRAMES is above 250 with no page error.
  - Under `--force-prefers-reduced-motion`, FRAMES is at most 1.
  - In dev, navigating home → /story → home leaves exactly one canvas loop running: a `window.__asciiLoops` counter, dev-only, equals 1.
- [ ] **Commit:** "feat: live ASCII air field on the home hero"

### Task 7: Static texture on inner pages, docs, final checks

**Files:**
- Modify:
  - `app/globals.css`: a `.a-texture` body background. It is a static CSS background of faint `.`, `'` and `:` from a tiny inline SVG data URI made of text glyphs, at opacity ≤ 0.08.
  - `CLAUDE.md` §7
  - `docs/design/README.md`

**Steps:**
- [ ] **Texture:** apply `.a-texture` to the inner routes, not the home hero.
- [ ] **CLAUDE.md §7:**
  - Replace the three-skins paragraph and the INSTRUMENT guardrails with the single-skin direction, pointing to the spec.
  - Keep the palette, typography (Plex Mono + Newsreader for the hadith), motion rules and quality floor.
- [ ] **docs/design/README.md:** add a "superseded by the ASCII skin spec" note at the top.
- [ ] **Run:**
  - `npm run lint && npm run build`
  - `node --test lib/ascii/`
  - Headless screenshots of every route at 1440 and 500.
  - A no-JS screenshot of home: Chrome `--blink-settings=scriptEnabled=false`, where the real-text H1 must be visible.
  - The privacy-blacklist grep from CLAUDE.md §10.
- [ ] **Commit:** "docs: ASCII is the only skin"

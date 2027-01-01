# «Goo Park» — the look (2027-01)

The owner picked cartoon outlined icons and asked for a fully custom, detailed design: «кастомный дизайн, а не копирка первого
брейнроткраша… уникально… кнопки в удобных местах… удиви». Only the TEST server gets it until he says «на прод».

**World.** A night amusement park run by **Крашик**, our lime slime (`src/components/goo/Krash.tsx`). Every screen is an attraction: cases =
the chest shed, upgrader = Крашик hanging on a wheel, автоматы = claw machines, crash = the rocket ride, mines = a minefield at the park's edge…
Everything looks like a **sticker**: one ink outline (`--ol` 2.5px `--ink`), flat fills, a light top edge and a darker lip, a HARD drop under what you can
press (`--drop`, no blurred shadows), a white gloss blob. Chunky Dela Gothic titles with an ink contour, Rubik for everything else.

## Use
- Tokens `src/styles/goo/tokens.css`: colours `--lime --sun --orange --pink --red --sky --mint --grape --stone` each with `-hi` / `-lo`; surfaces
  `--surface-1|2|3`, `--well`; `data-tone="lime|sun|…"` or `.tier-*` on an element sets `--t --t-hi --t-lo`. Lime = the main action and wins, sun = money,
  red = loss/danger, grape = neutral. Never raw colours in page CSS (SVG art may use the same hexes).
- Pieces `base.css`: `.g-card` (+ `data-tone`, `.is-press`, `.g-snow` = a snow cap in winter), `.g-well`, `.g-rays`, `.g-dots`, `.g-tag`, `.g-price`, `.g-num`, `.g-bar`, `.g-stack`,
  `.g-row`, `.g-grow`, one-shot `.g-pop` / `.g-rise` (`--d` delay). Controls `controls.css`: `.btn` (`--primary` lime, `--gold`, `--danger`, `--ghost`, `data-tone`, `--sm|--lg|--block`), `.chip`,
  `.tabs`, `.input`, `.switch`, `.sheet`, `.bcard`, `.empty`, `.pill`, `.panel`.
- Components: `<SectionHead icon title count href>`, `<Dock>` (the page's ONE main action, fixed above the bottom bar), `<Krash pose mood hat>` + `useHat()`,
  `<Glyph name>` (72 cartoon icons in `public/goo/i`, generator `scripts/goo/icons.mjs`), `<EmptyState>`, `<Coin>`, `<Sheet>`.
- Page CSS: `src/styles/goo/<page>.css`, imported by the page component. NEW class names (`<page>-…` or BEM of a new block); do not reuse the older class names
  on rebuilt markup — everything old lives in `@layer legacy` (`src/styles/legacy.css`) and would leak its pseudo-elements. Un-layered rules beat legacy whatever the selector.

## Rules
1. Thumb first: the main action of a page is in `<Dock>` (or within the lower half of the screen); primary choices sit near it; destructive things far from it. Targets ≥ 44 px.
2. Detail: a page is not a stack of identical rounded cards. Each has its own illustrated hero drawn for it (inline SVG or `public/goo/<page>/*.svg`, ink outline 3–5 px, flat fills,
   2–3 tones, gloss), art that breaks out of its card, different silhouettes (tickets, signs, flags, awnings, cabinets), Крашик reacting to what happens.
3. Ours: no other app's characters, logos, names, layouts 1:1 or colours. No griffin, no pixel art, no teal.
4. Honest: what is shown is what is rolled. No near-miss animation, no unreachable prizes, no fake activity, no invented numbers, no false urgency. 18+ stays.
5. Speed (weak phones in Telegram): only `transform`/`opacity` animate, one-shot, on an event; no endless decoration loops, no blur/backdrop-filter, no animated filters or shadows.
   `prefers-reduced-motion` and `html[data-lite]` → still. Pictures lazy, `decoding="async"`, sized (no layout shift).
6. 360–430 px phones without sideways scroll, 320 px readable, PC ≥ 900 px (`:root[data-layout='pc']`) uses the width (2–3 columns), not a stretched phone.
7. Text contrast ≥ 4.5:1 (ink on bright fills, white on violet). Numbers `tabular-nums`, never cut off. Russian, friendly «ты», short; no walls of text — explanations behind «?».
8. Logic stays: same API calls, sounds (`sfx`), demo marks, streamer blur (`data-private`), `data-tour`, aria labels, error toasts, optimistic guards. Rework markup/CSS, keep behaviour.

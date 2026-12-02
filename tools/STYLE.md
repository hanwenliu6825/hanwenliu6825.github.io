# Illustration style for hanwenliu's homepage — "kira line"

The page itself is a clean, quiet academic layout (white ground, deep-navy text, gold accent, Inter + Georgia).
The illustrations are the playful layer: small anime-sticker drawings in the palette of the site's mascot
(a chibi whale-girl: indigo hair, navy dress, white lace, gold trim — see `assets/pet/poster.webp`).
They must look like one hand drew all of them.

## Palette (use these custom properties; they are defined on :root in site.css)
| token        | value    | use |
|--------------|----------|-----|
| `--k-ink`    | #1f2a5c  | every outline and dark detail |
| `--k-navy`   | #2f3f8f  | deep fills (her dress) |
| `--k-blue`   | #4f7be0  | main mid-blue fill (her hair) |
| `--k-sky`    | #a9cdff  | light blue fill |
| `--k-ice`    | #eaf3ff  | tile / background tint |
| `--k-cream`  | #fff8ea  | paper, lace, "white" objects |
| `--k-gold`   | #e7b55c  | the one warm accent (her trim) — highlights, the thing that matters |
| `--k-blush`  | #ffb3c1  | tiny cute touches only (cheeks, a heart) — never more than 5% of a drawing |

No other colours, no gradients, no drop shadows, no blur filters.

## Line and shape
- Outlines: `stroke: var(--k-ink)`, `stroke-width: 2` (1.75 for drawings under 40 px), `stroke-linecap: round`, `stroke-linejoin: round`.
- Flat fills. One optional cel-shadow shape (a slightly darker token of the same family, e.g. `--k-blue` under `--k-sky`) on the lower right of a main form.
- Round, soft geometry: generous corner radii, slightly chubby proportions (chibi), nothing spiky except the sparkle.
- The signature mark is a 4-point sparkle ("kira"): `M0-8C1-2 2-1 8 0 2 1 1 2 0 8-1 2-2 1-8 0-2-1-1-2 0-8Z` scaled as needed, filled `--k-gold` (or `--k-cream` on dark shapes), outlined in ink at stroke-width 1.5. At most two per drawing.
- No lettering inside drawings beyond single symbols (?, !, ♪, </>). No brand logos, no real characters or game artwork, no real people.
- Everything is inline SVG. Give each drawing a `<title>` only if it is not decorative; decorative ones get `aria-hidden="true"`.

## Motion
- At rest: completely still.
- While its trigger is on, a drawing plays a short loop (0.8–2.4 s) using only `transform`, `opacity`, `stroke-dashoffset`.
  Ease with a little overshoot: `cubic-bezier(.3,1.4,.5,1)` for pops, `ease-in-out` for floats.
- Set `transform-box: fill-box; transform-origin: center` on animated SVG parts.
- `@media (prefers-reduced-motion: reduce)`: no animation at all (the still drawing must already read well).
- Keyframe names are prefixed (`art-…` for paper art, `hob-…` for hobby stickers) so they never collide.

## Reference fragment (shows stroke, fill, sparkle usage)
```html
<svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true">
  <g fill="none" stroke="var(--k-ink)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <rect x="7" y="13" width="34" height="24" rx="6" fill="var(--k-cream)"/>
    <path d="M9 17l15 11 15-11" />
    <path transform="translate(38 12) scale(.6)" stroke-width="2.5" fill="var(--k-gold)" d="M0-8C1-2 2-1 8 0 2 1 1 2 0 8-1 2-2 1-8 0-2-1-1-2 0-8Z"/>
  </g>
</svg>
```

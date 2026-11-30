# Unwrapit design system

**Source of truth:** Figma → [Unwrapit Website › Design system](https://www.figma.com/design/K199K9t28Xz2NKBmJmBxCM/Unwrapit-Website?node-id=2-1308)
(page "Light Mode / Whole Website", section `2:1308`).

Every colour and type style on the site must come from that section. The tokens live in
[`src/app/globals.css`](src/app/globals.css) (`@theme` for colours, `:root` `--type-*` for type).
If the Figma section changes, update the tokens there first — components should only consume tokens.

Rules for code:

- Use the Tailwind colour tokens below (`bg-pink`, `text-muted`, `border-stroke`…). No raw hex in components,
  except inside illustration SVGs exported from Figma.
- Use the type classes (`type-h1` … `type-legal`) for text styles instead of combining `text-xl font-light tracking-…`.
- CTAs have 2px corners and a 2px inside stroke; 44px tall in heroes, 58px inside sections (`size="lg"`).
- Type styles are Tailwind `@utility` classes, so responsive variants work (`type-h6 lg:type-h4`).
- Font: Archivo (variable, 200–500 used).

## Colours

Light Mode Functional Palette

| Token | Hex | Figma name |
| --- | --- | --- |
| `mint` | `#F6FFFB` | Light Background |
| `layover` | `#E2F4EC` | Content Layover |
| `stroke` | `#C0D6CC` | Stroke |
| `stroke-dark` | `#A1B5AC` | Dark Stroke Hover |
| `indigo` | `#15112A` | Primary Black |
| `muted` | `#15112A` @ 75% | Secondary text (as used in the page designs) |

Brand colours: each has a 100% base and, where Figma defines one, a dark shade. Tints are opacities of the base:
12.5%, 25%, 50%, 75% (e.g. `bg-pink/25`).

| Token | Base | Dark shade token |
| --- | --- | --- |
| `pink` (Magenta) | `#FF00DB` | `pink-dark` `#B20099` (alias `pink-cta`) |
| `red` | `#FF584E` | `red-dark` `#CE382F` |
| `yellow` | `#FFE029` | — |
| `green` | `#08F085` | `green-dark` `#00CA6D` |
| `teal` | `#78F7D1` | `teal-dark` `#58BD9F` |
| `mint-bright` (Mint) | `#B1FFFF` | — |
| `cerulean` | `#4DDCE5` | `cerulean-dark` `#1CB3BD` |
| `blue` | `#086EFA` | `blue-dark` `#03439C` |
| `purple` | `#7602FF` | `purple-dark` `#5100B0` (alias `darkpurple`) |

## Typography

Desktop applies from the `lg` breakpoint (1024px); below that is "Mobile and tablet".

| Class | Desktop size / line height / weight / tracking | Mobile & tablet |
| --- | --- | --- |
| `type-h1` (`display-1`) | 60 / 120% / Extra Light 200 / −2% | 44 / 100% / Light 300 / −2% |
| `type-h2` (`display-2`) | 48 / 100% / Extra Light 200 / −2% | 32 / 100% / Light 300 / −2% |
| `type-h3` (`display-3`) | 28 / 100% / Light 300 / 0% | 24 / 109% / Light 300 / −2% |
| `type-h4` | 24 / 100% / Regular 400 / −3% | 20 / 125% / Regular 400 / −3% |
| `type-h5` | 20 / 130% / Light 300 / −3% | 18 / 130% / Extra Light 200 / −3% |
| `type-h6` | 18 / 125% / Regular 400 / −0.3% | 16 / 120% / Extra Light 200 / −2% |
| `type-body` (default `body`) | 16 / 135% / Light 300 / −0.5% | same |
| `type-tag` (`eyebrow`) | 14 / 100% / Medium 500 / +5%, uppercase | 12, otherwise same |
| `type-cta` (buttons) | 18 / 109% / Regular 400 | 15 / 109% / Regular 400 |
| `type-legal` | 14 / 130% / Light 300 | 12 / 130% / Light 300 |
| `type-lead` | 18 / 22px / Extra Light 200 / −2% | 16 / 19px / Extra Light 200 / −2% |

Rich text (`.prose-unwrapit`) inherits Body; article `h2` → H3, `h3` → H4, `h4`/`h5` → H5.

How the styles are applied across components:

| Use | Style |
| --- | --- |
| Page titles, big stats, calculator total | H1 |
| Section headings, prices | H2 |
| Card / plan / form titles, quotes, mobile menu items | H3 |
| FAQ questions, feature titles | H4 |
| Lead copy under page and section headings, stat labels, banner subtitles (`type-lead`) | Lead |
| Card titles, rich-text intros, sub-menu items | H5 |
| Tab labels, small emphasised names | H6 |
| Eyebrows, "Learn more" / "Apply now" labels, badges, footer column titles | Tag |
| Meta lines, captions, form labels and errors, breadcrumbs, footer legal row | Legal |

Exceptions: icon glyph sizes (arrows, ×, +, ✓) and the decorative 404 number are sized as graphics, not type;
`HomeArtwork.tsx` is an illustration exported from Figma; `home.css` positions the homepage against its own
Figma frame and overrides some sizes there.

Where the Figma specimen and its label column disagree (for example desktop H6 is labelled "extra light 120%"
but the specimen is Regular 125%), the values above follow the **rendered specimen**.

## Pulling values from Figma again

`FIGMA_TOKEN` (read-only personal access token) is in `.env.local`. The design system node can be dumped with:

```bash
curl -s -H "X-Figma-Token: $FIGMA_TOKEN" "https://api.figma.com/v1/files/K199K9t28Xz2NKBmJmBxCM/nodes?ids=2-1308" > /tmp/ds.json
```

The file has no published styles or variables, so values are read from the swatch and specimen layers.

## Page layout (Figma page designs)

- Frame: 1440px max, 112px side gutters (24px on phones) — `.container-site`.
- Sections: 40px vertical padding on desktop, 30px on phones (`Shell` default). Section headings are
  centered H2 + Lead, 40px above content (`SectionHeading` in `components/sections/shared.tsx`).
- Cards: 1px `stroke` border, 2px corners; tiles use the `layover` fill. Card images fall back to brand
  colour blocks (yellow, pink, teal, blue, cerulean, purple) as in the mock-ups.
- Banners: gift box CTA = magenta panel with a yellow highlight and a dark-magenta button; budget CTA = purple panel.
- Highlighted heading words are coloured only (no underline).
- Header and footer are the Figma versions on every page; breadcrumbs are kept for screen readers and
  JSON-LD but not shown.

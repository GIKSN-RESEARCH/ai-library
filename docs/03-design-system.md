# 03 Design system

The look is a quiet reference tool: closer to a documentation site or a printed index than a product page. Text on white, hairlines instead of boxes and one ink colour. The film is the only moving thing on the page.

Ready-made files: `packages/design/tokens.css`, `packages/design/base.css`, `packages/design/film.ts`. Use them as they are.

## Colour

Monochrome by decision. The accent is the ink colour (`#0B0B0C`), so "accent" in the prototypes now means ink.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#FFFFFF` | `#0B0B0C` | Page |
| `--ink` | `#0B0B0C` | `#EDEDEF` | Headings, primary text, accent |
| `--body` | `#3A3B42` | `#C9C9CF` | Long-form paragraphs |
| `--mute` | `#62636B` | `#A0A0A8` | Meta, labels, secondary text |
| `--faint` | `#A6A6AE` | `#5C5C64` | Decoration only |
| `--line` | `#E7E7EA` | `#26262B` | Hairlines |
| `--dash` | `#D7D7DC` | `#34343A` | Dashed rules in lists and stats |
| `--hov` | `#F5F5F6` | `#17171A` | Hover fill, segmented control track |
| `--scr` | `#F5F5F6` | `#141416` | The film screen |
| `--tint` | 6% ink on bg | same rule | Selected topic tab, row hover |

Rules:
- Selected and active states use ink plus weight (500 or 600) or an ink underline. Never a new colour.
- The only filled ink blocks are: the Search button, the Play state in films, switches when on, the `QUERY`/`POS` style data chips inside films.
- Green and red are not used anywhere in v1.

## Type

Geist for everything. Geist Mono only for: paper codes in films, data labels inside films (`DIM 64`, `STEP 6 / 6`), and code. On the site, codes like `TR-001` use Geist small caps, not mono, as in the prototype.

| Role | Size / line height | Weight | Tracking | Notes |
|---|---|---|---|---|
| Wordmark (masthead) | `clamp(46px, 9.6vw, 148px)` / .9 | 800 | -.045em | Uppercase, centred |
| Closing headline | `clamp(34px, 4.8vw, 72px)` / .95 | 800 | -.04em | Uppercase |
| Featured film title | `clamp(30px, 3vw, 44px)` / 1.05 | 600 | -.03em | |
| Paper page title (h1) | `clamp(26px, 2.6vw, 38px)` / 1.1 | 600 | -.025em | `text-wrap: balance` |
| Section heading (h2) | 38px / 1 | 600 | -.03em | "All papers" |
| List item title (h3) | 22px / 1.2 | 600 | -.015em | |
| Lead blurb | 19px / 1.5 | 400 | -.005em | Landing "What this is" |
| Dek | 17px / 1.6 | 400 | 0 | `--body` |
| Body | 16px / 1.6 (landing), 1.55 (paper) | 400 | 0 | Max 68ch |
| Small | 15px, 14px, 13px | 400 | 0 | Meta, hints |
| Small caps label | 12px | 500 | .14em | Uppercase, `--mute` |
| Box tag | 11px | 500 | .12em | Uppercase, 1px border |

## Layout

### Landing (from `reference/prototypes/landing.html`)

- Container: `max-width: 1360px`, side padding `max(2.8vw, 20px)`.
- Top border: 3px solid ink across the full page.
- Utility row 48px high, three columns (`1fr auto 1fr`): project label left, mark centre, links right.
- Topic tabs: full-width band between two hairlines, 8 equal columns separated by hairlines, 46px high.
- Front page: three columns `1fr 2fr 1.15fr`, the centre column framed by hairlines left and right, 40px vertical padding, 36px inner padding.
- List: `1fr 340px` with a hairline between.
- Breakpoints: **1100px** (front page goes to two columns with the featured film full width on top; list sidebar goes under the list in two columns), **760px** (single column, tabs scroll horizontally, list meta moves under the title).

### Paper page (from `reference/prototypes/paper-dropout.html`)

- Top bar 56px: "AI Library" wordmark text left, links right, hairline under.
- Shell grid: `248px minmax(0, 1fr) 300px`, gap 40px, padding `28px max(2vw, 16px) 64px`. Left and right rails are sticky at `top: 20px`.
- Details under the screen: `max-width: 880px`.
- Breakpoints: **1280px** (paper list becomes a horizontal scroller above the screen; two columns remain), **980px** (single column in this order: paper list, screen, controls, details; theatre button hidden), **600px** (captions move under the screen as text; tables stack), **560px** (volume slider and chapter name hidden in the control bar).

## Components

Build these once and reuse them. Class names in brackets are the prototype's, for finding the reference CSS.

- **Utility row** (`.util`): small caps, links with `.ul` underline, mark centred.
- **Mark**: the 3 by 5 pixel play mark. Use `assets/brand/mark.svg`; at 6px per cell it is 18 by 30.
- **Masthead** (`.mast`, `.word`, `.tagl`): wordmark plus a one-line tagline in `--mute`, max 60ch.
- **Topic tabs** (`.tabs`): buttons with `aria-pressed`; selected uses `--tint` background and weight 500. Includes "All".
- **Search box** (`.sbox`): 52px high, 1px border that turns ink on focus, icon left, ink "Search" button right in small caps on `--on-accent`.
- **Kicker row** (`.kick`): small caps code plus box tags (topic, "Film · 2:08").
- **Stats list** (`.stats`): label left in small caps, number right, dashed rules.
- **Up next list** (`.next`): title plus meta line, dashed rules.
- **Topic index** (`.topics`): code, name, count in a 3-column grid row, hairlines.
- **Paper list item** (`.it`): number, content, meta column (year, first author, status). Published items have weight 600 titles and an ink status; "In the works" titles use `--body` and weight 500.
- **Side sections** (`.side .sec`): small caps heading, definition list with hairlines.
- **Closing CTA** (`.close`, `.two`): uppercase headline, two columns split by a hairline.
- **Footer** (`footer .fg`): four columns (brand, topics, index, GIKSN links), bottom row with copyright and the disclosure line.
- **Paper rail** (`.lib`, `.pi`): title clamped to two lines, meta line; current paper marked with a 6px ink dot.
- **Screen** (`.screen`): 16:9, `--scr` background, 4px radius, overflow hidden.
- **Control bar** (`.ctl`, `.cbar`, `.cb`): see `05-player.md`.
- **Chapter list** (`.chap`): timestamp column 44px in `--mute`, title; current chapter weight 500 with a 2px ink progress line under it.
- **Switch** (`.sw`): 36 by 22, pill, ink when on.
- **Segmented control** (`.speed` in menu): `--hov` track, selected segment on `--bg` with `--shadow-seg`.
- **Detail tabs** (`.det .tabs`): text tabs, 2px ink underline on the selected tab, horizontal scroll on small screens.
- **Equation list** (`.eqs`): heading, KaTeX block (18px, horizontal scroll if wide), explanation, source in `--mute`.
- **Results table** (`.res`): ink rule under the header, hairlines between rows, numbers right-aligned and tabular, "Where" column in `--mute`. Stacks into label/value rows under 600px.
- **Transcript** (`.tx`): timestamp button (ink, tabular) then the line; chapter starts get a bold chapter name.
- **Key terms** (`dl`): term column 200px, definition in `--mute`.

## Motion in the interface

Only these. Everything else is static.

| Element | Motion |
|---|---|
| Player controls and scrim | Fade in and out, `--t-ui` (0.2s), shown on pointer move, hidden after 2.5s of no movement while playing |
| Seek bar | Height 3px to 5px on hover, knob scales in, `--t-fast` |
| Volume slider | Width 0 to 72px on hover or focus, `--t-ui` |
| Captions | Opacity `--t-cap`; they lift from 6% to 15% from the bottom when controls show |
| Switch | Knob slides, `--t-ui` |
| Topic or search jump | Smooth scroll to the list, instant with reduced motion |
| Featured film on landing | Plays muted on a loop; replaced with a still when reduced motion is on |

No page transitions, no scroll-triggered reveals, no hover lifts, no skeleton shimmer.

## Voice

- Write like a careful reference librarian: what the thing is, what it does, where the number comes from.
- Headlines say the idea in plain words. "Dropout: switching off half the network to stop overfitting", not "Dropout Explained".
- Use the paper's own terms, then define them in Key terms.
- No em dashes, no Oxford commas, British spelling.
- Disclosure line, always in the footer: "Independent · AI-assisted · Not reviewed by the papers' authors · Thanks to arXiv for use of its open access interoperability".

## What to avoid (these are what made earlier drafts look generic)

- Gradients, glows, blurred blobs, glass panels, neon accents.
- Rounded cards with shadows in grids; icon-in-a-circle feature rows.
- Big hero illustrations or 3D renders.
- Centred marketing copy blocks with three bullet benefits.
- Emoji, sparkles, "AI" badges.
- Any colour other than the greys and ink above.

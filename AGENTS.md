# AGENTS.md

Standing instructions for any coding agent working in this repository. Read this file fully before every task. The docs in `docs/` hold the detail; this file holds the rules.

## The product in one paragraph

AI Library explains AI research papers as short animated films. A static site lists the papers; each paper page plays its film in a custom player (centre), with chapters and controls on the right and typeset equations, sourced results, a transcript, key terms and notes underneath. Films are Remotion compositions: the site plays them live in the browser with `@remotion/player`, and the same compositions can render to MP4 when a downloadable copy is wanted. There is no backend, no accounts and no uploads. Requests come through GitHub Discussions.

## Stack (do not swap without being asked)

- **Monorepo:** pnpm workspaces.
- **Site:** Astro, static output, React islands only where interaction needs them (player, search, tabs). TypeScript strict.
- **Films:** Remotion (one version pinned across the whole repo), React 19, KaTeX for maths.
- **Content:** JSON files under `content/papers/<slug>/`, validated by the Zod schema in `schemas/paper.ts` through Astro content collections. Invalid content must fail the build.
- **Styling:** plain CSS with the custom properties in `packages/design/tokens.css`. **No Tailwind, no CSS-in-JS, no component libraries (shadcn, MUI, Chakra, Radix themes), no icon packs.** Icons are the inline SVGs from the prototypes.
- **Hosting:** Cloudflare Pages (static). Analytics: Cloudflare Web Analytics only.

Check the latest stable version of each package when you add it, and pin exact versions. Remotion packages must all share one exact version.

## Commands (keep these working)

```
pnpm install
pnpm dev            # site at localhost:4321
pnpm build          # static build of the site into apps/web/dist
pnpm check          # astro check + tsc + content validation + lint
pnpm films:studio   # Remotion Studio for all films
pnpm films:still <slug> <frame>   # PNG still, poster and OG image
pnpm films:render <slug>   # optional MP4 into exports/ (gitignored)
pnpm paper:new <arxiv-id> <slug> <topic>   # scaffold a paper from the arXiv API
pnpm lint:copy      # no em dashes, no Oxford commas
```

## Sources of truth, in order

1. `DECISIONS.md` (latest decisions override everything older)
2. `docs/03-design-system.md` (tokens and component rules)
3. `reference/prototypes/*.html` (the approved look and behaviour; open them in a browser)
4. The other docs

If two sources disagree and the order above does not settle it, stop and ask instead of guessing.

## Design rules (the look is the product)

- Monochrome. White background, ink `#0B0B0C`, greys from the tokens. The accent **is** ink (`--accent: #0B0B0C`). No second colour anywhere in the UI, no gradients, no glows, no glassmorphism, no drop shadows except the two defined in the tokens (menu and segmented control).
- Geist for everything, Geist Mono only for codes, timestamps-in-films and data labels where the design doc says so. Self-host the fonts from `assets/fonts/`; never load Google Fonts.
- Hairlines (`1px solid var(--line)`) and dashed rules (`1px dashed var(--dash)`) instead of boxes and cards. Square corners on layout; small radii only on player controls (9px), the screen (4px) and menus (12px).
- Small caps labels: 12px, weight 500, letter-spacing .14em, uppercase, `--mute`.
- Numbers use `font-variant-numeric: tabular-nums`.
- Reproduce the prototype spacing and breakpoints. Do not "improve" the layout, add hero illustrations, add emoji, add testimonial or feature-card sections or add animations that are not specified.
- Motion in the UI is limited to what `docs/03-design-system.md` lists. Respect `prefers-reduced-motion` everywhere.

## Copy rules (all user-facing text, including alt text and commit-visible strings)

- Plain, specific, calm. Say what the thing is or does. No hype words ("revolutionary", "unlock", "seamless", "supercharge", "dive into").
- **No em dashes. No en dashes as punctuation. No Oxford commas.**
- British spelling, matching the prototypes (normalise, maths, colour).
- Sentence case for headings, except the wordmark and the uppercase small-caps labels.
- Never invent a number, quote, author, date or result about a paper. Every figure on a paper page comes from the paper data files, which carry their source location.

## Accessibility (non-negotiable)

- Every control reachable and operable by keyboard, with a visible `:focus-visible` ring.
- The player has the keyboard map in `docs/05-player.md`, ARIA labels on every button, `role="slider"` with `aria-valuenow` on the seek bar, and live captions in an `aria-live="polite"` region.
- Tabs use the WAI-ARIA tabs pattern (arrow keys move between tabs).
- Colour contrast at least 4.5:1 for body text and 3:1 for large text and UI.
- Pages work without JavaScript for reading (titles, overview, equations, results, transcript). The player and search may need JavaScript.

## Performance budgets

- Landing page: under 100 KB of JavaScript, gzipped. No film JavaScript loads on the landing page except the featured preview, and that loads only after the page is idle and only if the user has not asked for reduced motion.
- Paper page: the player island and the paper's composition are lazy-loaded; the page text must render first.
- Lighthouse on a mid-range mobile profile: Performance 90+, Accessibility 100, Best Practices 100, SEO 100.

## Content and paper accuracy

Follow `docs/08-content-policy.md`. In short: link to the paper, never host its PDF; redraw figures from numbers the paper states and mark them as redrawn; label anything illustrative as "Illustrative"; mark notation that is ours as "Our notation"; keep the arXiv acknowledgement in the footer.

## Definition of done for any task

- `pnpm check` and `pnpm build` pass with zero warnings you introduced.
- The changed pages match the prototype screenshots at 1440px and 390px wide. Attach your own screenshots at both widths to the task summary.
- Keyboard-only walkthrough of anything you touched works.
- No new dependency without a one-line reason in the summary.
- No em dashes or Oxford commas in any string you added (run `pnpm lint:copy`).
- You changed nothing outside the task's scope. If you noticed something else that is wrong, list it in the summary instead of fixing it.

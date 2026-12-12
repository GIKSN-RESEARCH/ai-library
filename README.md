# AI Library build kit

Everything needed to build AI Library with ChatGPT Codex: the specs, the design system, the brand assets, the content model with seed data and the working prototypes the specs were written from.

AI Library explains AI research papers as short animated films. Each paper gets one page: the film plays in a player in the centre, the chapters and controls sit on the right and the equations, results, transcript, key terms and notes sit under the film. It is a GIKSN Research project, a static site on Cloudflare, with paper requests taken through GitHub Discussions.

## How to use this with Codex

1. Clone [GIKSN-RESEARCH/ai-library](https://github.com/GIKSN-RESEARCH/ai-library) and open the checkout in Codex. The kit files and `AGENTS.md` are at the repository root.
2. Read `DECISIONS.md` and settle the open items, or leave the defaults.
3. Check the [repository setup before M0](docs/09-build-plan.md#repository-setup-before-m0). The Cloudflare setup comes at M9.
4. Open the repo in Codex and run the milestones in `docs/09-build-plan.md` in order, one task per milestone. Each one has a prompt you can paste as it is and acceptance checks to review against.
5. After each milestone, open the site and compare it with the screenshots in `assets/screenshots/`. The prototypes in `reference/prototypes/` open straight in a browser and are the source of truth for look and behaviour.

## What is in here

| Path | What it is |
|---|---|
| `AGENTS.md` | Standing rules for Codex: stack, commands, design rules, copy rules, definition of done |
| `DECISIONS.md` | What is settled, and the open questions with their defaults |
| `docs/01-product.md` | What the product is, who it is for, what v1 includes and leaves out |
| `docs/02-architecture.md` | Stack, repo layout, data flow, hosting, build and deploy |
| `docs/03-design-system.md` | Tokens, type, layout, components, motion and copy voice |
| `docs/04-pages.md` | Every page and state, section by section, with breakpoints |
| `docs/05-player.md` | The film player: controls, keyboard, captions, deep links, embed mode |
| `docs/06-film-template.md` | The one film template: canvas, chapter structure, shot cards, narration, QA |
| `docs/07-content-pipeline.md` | How a paper goes from request to published page |
| `docs/08-content-policy.md` | Accuracy, attribution and reuse rules for paper content |
| `docs/09-build-plan.md` | Milestones with Codex prompts and acceptance checks |
| `docs/10-free-hosting.md` | How the platform stays free to host and fast, with the limits to watch |
| [`docs/DEPLOY.md`](docs/DEPLOY.md) | Cloudflare Pages setup, domain cutover and release checks |
| `packages/design/` | Ready-made `tokens.css`, `base.css` and `film.ts` (the same tokens for Remotion) |
| `scripts/` | Working scripts: copy lint, new paper from the arXiv API, captions file, most-requested list |
| `schemas/paper.ts` | Zod schema for paper data (the contract between content and code) |
| `content/` | Topics list, the paper index and the Dropout paper with full data |
| `assets/brand/` | Mark, wordmark, lockup (light and dark), favicon, app icons, default OG image |
| `assets/fonts/` | Geist and Geist Mono variable fonts with their SIL OFL licence |
| `assets/stills/` | Stills from the Dropout film, used as posters and fallbacks |
| `assets/screenshots/` | Prototype screenshots, desktop and mobile |
| `reference/prototypes/` | The approved landing page and Dropout paper page as single HTML files |
| `.github/` | Discussion form for paper requests and an issue form for reporting errors |

## Working rule

When a spec and a prototype disagree on look or behaviour, the prototype wins, except where `docs/03-design-system.md` or `DECISIONS.md` records a later change (for example the accent colour, which is now `#0B0B0C` everywhere).

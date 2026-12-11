# 09 Build plan

Run these milestones in order, one Codex task each. Paste the prompt as it is. Review the result against the acceptance checks and the screenshots before starting the next one. If a milestone comes back too big to review, ask Codex to split it.

Every prompt assumes Codex has read `AGENTS.md` (it does so automatically).

## Repository setup before M0

The public repository is [GIKSN-RESEARCH/ai-library](https://github.com/GIKSN-RESEARCH/ai-library). The default branch is `main` and the kit lives at the repository root. Clone it and start M0 on a working branch.

```sh
git clone https://github.com/GIKSN-RESEARCH/ai-library.git
cd ai-library
git switch -c scaffold
```

- Keep Issues and Discussions enabled. In Discussions, create an open-ended category named `Paper requests` with the slug `paper-requests`. GitHub matches the category to `.github/DISCUSSION_TEMPLATE/paper-requests.yml` on `main`.
- Verify the [Paper requests category](https://github.com/GIKSN-RESEARCH/ai-library/discussions/categories/paper-requests) and the [Report an error form](https://github.com/GIKSN-RESEARCH/ai-library/issues/new?template=report-error.yml). The templates use the `request` and `correction` labels.
- Use `GITHUB_REPO=GIKSN-RESEARCH/ai-library` and `REQUEST_CATEGORY=Paper requests` for the requests feed. Add the optional read-only `GITHUB_TOKEN` at M8 if the feed is enabled.
- CI checks the kit copy on `main`. It switches to the pnpm checks when M0 adds the workspace files. The scheduled rebuild starts calling Cloudflare once `CF_PAGES_DEPLOY_HOOK` is set at M9.

---

## M0 Scaffold

**Prompt**
> Set up the monorepo described in `docs/02-architecture.md`: pnpm workspace, `apps/web` (Astro, static output, React integration, sitemap), `packages/design` (keep the existing `tokens.css`, `base.css`, `film.ts`), `packages/films` (Remotion, empty Root with no compositions yet), `.nvmrc` with the current Node LTS. Wire Astro content collections to the JSON in `content/` using the Zod schemas in `schemas/paper.ts` (papers from `content/papers/*/paper.json` plus each paper's other files, topics from `content/topics.json`, order from `content/order.json`). Add the root scripts listed in `AGENTS.md` plus `lint:copy` (runs `scripts/lint-copy.mjs`), `paper:new` (runs `scripts/new-paper.mjs`), `test:links` and `test:lighthouse` (stubs that exit 0 for now). Copy `assets/fonts/*` to `apps/web/public/fonts/` and `assets/brand/*` to `apps/web/public/brand/`. Pin exact versions. Do not build any pages yet beyond a placeholder index that lists paper titles from the collection.

**Acceptance**
- `pnpm install && pnpm check && pnpm build` pass. Breaking a field in `content/papers/dropout/paper.json` makes `pnpm check` fail with a clear message.
- `.github/workflows/ci.yml` passes on a pull request.
- No Tailwind or UI library in any `package.json`.

---

## M1 Base layout and shared components

**Prompt**
> Build `layouts/Base.astro` (html lang en-GB, meta, favicon and icons from `/brand`, preload the Geist sans font, import `tokens.css` and `base.css`, Cloudflare Web Analytics snippet behind a `PUBLIC_CF_BEACON` env var that renders nothing when unset). Build the shared components from `docs/03-design-system.md`: utility row with the mark, footer, small caps label, box tag, kicker row. Match `reference/prototypes/landing.html` exactly for these parts, including breakpoints. Put site constants (name, URLs, featured slug and the GitHub repository and discussion category given above) in `apps/web/site.config.ts`.

**Acceptance**
- Utility row and footer match `assets/screenshots/landing-desktop-full.png` and `landing-mobile-full.png` at 1440px and 390px.
- Focus ring visible on every link.

---

## M2 Landing page

**Prompt**
> Build `/` to `docs/04-pages.md` and `reference/prototypes/landing.html`: masthead, topic tabs, find a paper, front page (what this is with computed stats, featured slot showing the featured paper's poster and copy, up next, topic index), the list with sidebar, closing section, footer. All lists and counts come from the content collections in `content/order.json` order. Filtering by topic and search run on the client as a small island or vanilla script over a JSON index built at build time; without JavaScript the full list shows and tabs and search are hidden. Selecting a tab or searching scrolls to the list (instant with reduced motion). Use the Dropout poster from `assets/stills/idea.webp` until films exist.

**Acceptance**
- Side by side with the prototype at 1440, 1100, 760 and 390px: same structure, spacing and type.
- JavaScript on the page under 100 KB gzipped.
- Every string matches `docs/04-pages.md`; `pnpm lint:copy` passes.

---

## M3 All papers, 404, RSS, SEO

**Prompt**
> Build `/papers/` (compact masthead, tabs, search, list; `?topic=` and `?q=` supported and kept in the URL), `404`, `/rss.xml` (published papers only) and per-page SEO from `docs/04-pages.md` (title, description, canonical, OG and Twitter tags using `/brand/og-default.png` as the fallback image). Add `public/_headers` and `public/_redirects` as described in `docs/10-free-hosting.md`.

**Acceptance**
- `/papers/?topic=TR` shows only Training papers with the Training tab selected.
- RSS validates (W3C feed validator) and contains only Dropout.
- `_headers` has fewer than 100 rules.

---

## M4 Paper page without the player

**Prompt**
> Build `/papers/[slug]/` to `docs/04-pages.md` and `reference/prototypes/paper-dropout.html`, everything except the working player: top bar, left paper rail with search, the screen showing the poster with disabled controls, details (title, by line, actions, the six tabs with WAI-ARIA tabs behaviour, footnote), right rail (chapters list, parameters block, keyboard list), and the in-the-works state. Render KaTeX to HTML at build time (no KaTeX JavaScript in the browser). All tab panels are in the HTML; with JavaScript off they show one after another with headings. Hide a tab when its data is empty. "Report an error" opens the GitHub issue form prefilled with the slug.

**Acceptance**
- `/papers/dropout/` matches `paper-desktop.png`, `paper-desktop-full.png` and `paper-mobile-full.png`, with breakpoints at 1280, 980, 600 and 560px.
- `/papers/lora/` shows the in-the-works state.
- Equations render with JavaScript disabled.

---

## M5 The player

**Prompt**
> Build the player island to `docs/05-player.md`. To build it before the real film exists, add a temporary composition in `packages/films` that reads the paper's `chapters.json` and `transcript.json` and shows each chapter title large on the screen colour, so timing, chapters and captions can be tested end to end. Implement every control, the settings menu, the keyboard map, captions from the transcript (HTML overlay, and under the screen below 600px), theatre mode, full screen with the iPhone fallback, `?t=` deep links, copy link to this moment, transcript and chapter seeking, remembered preferences, Media Session and the loading and error states. Hide the Narration switch when the paper has no narration file.

**Acceptance**
- Keyboard-only walkthrough of every control works; screen reader names on every button.
- Dragging the seek bar is smooth; the page does not re-render per frame.
- `?t=86` opens at "Why it works", paused.

---

## M6 The Dropout film

**Prompt**
> Port the Dropout film from the script block in `reference/prototypes/paper-dropout.html` to a Remotion composition in `packages/films/src/papers/dropout/Film.tsx` at 1920 x 1080, 30 fps, following `docs/06-film-template.md`. Build the shot cards listed there as generic components in `packages/films/src/cards/` and use them. Keep the scenes, timing (from `chapters.json`), wording and motion of the prototype; use `packages/design/film.ts` for colours and support the dark palette through a `theme` prop. Wire `params.dropProbability` so the mask, survivors and why-it-works scenes respond live. Register it in `Root.tsx` and `registry.ts`, replace the temporary composition, and add `films:still` and `films:render` commands.

**Acceptance**
- Side by side with the prototype film, scene for scene, at the same timestamps.
- Drop probability 0.1, 0.5 and 0.9 all look right.
- Plays at 30 fps in the site's player on a mid-range phone; no single-frame blinks when scrubbing.
- A still at a chosen frame produces `poster.webp` (1600 x 900) and `og.png` (1200 x 630).

---

## M7 Featured film on the landing page

**Prompt**
> Replace the featured poster on `/` with the featured paper's film in a muted, looping Player island with captions on, loaded only when the browser is idle after first render. Keep the poster when the user prefers reduced motion or has Save-Data on. The whole screen links to the paper page.

**Acceptance**
- Landing page first load still under 100 KB of JavaScript before the idle load.
- With reduced motion on, no film code downloads.

---

## M8 GitHub requests

**Prompt**
> Run `scripts/fetch-requests.mjs` before the site build (it already fails soft). Show the top 5 requests with vote counts in a "Most requested" block in the landing page list sidebar when the file has entries. Point every "Request a paper" link at the Discussions category from `site.config.ts`. Link each in-the-works paper to its `discussionUrl` when present or to the new-discussion form otherwise. Keep the paper request link in `.github/ISSUE_TEMPLATE/config.yml` in sync with that category.

**Acceptance**
- Build passes with and without `GITHUB_TOKEN`.
- With no token, no "Most requested" block appears and nothing breaks.

---

## M9 Deploy and CI

**Prompt**
> Make the repo ready for Cloudflare Pages per `docs/10-free-hosting.md`: build command, output folder, Node version, build watch paths, caching headers. Replace the `test:links` and `test:lighthouse` stubs with a real link checker over `apps/web/dist` and Lighthouse CI with the budgets in `AGENTS.md`, run against a local static server. Write `docs/DEPLOY.md` with the exact one-time steps for a person to connect the repo in the Cloudflare dashboard, add the custom domain, set `GITHUB_TOKEN`, `GITHUB_REPO`, `REQUEST_CATEGORY` and `PUBLIC_CF_BEACON`, create the deploy hook and store it as the `CF_PAGES_DEPLOY_HOOK` secret.

**Acceptance**
- CI runs the full check on a pull request in under 10 minutes on a standard runner.
- Following `docs/DEPLOY.md` from scratch produces a live site.

---

## M10 Final quality pass

**Prompt**
> Audit the whole site against `AGENTS.md` and `docs/03-design-system.md`: accessibility (axe on every page type, keyboard walkthroughs), performance budgets, light and dark themes, Chrome, Firefox, Safari and iOS Safari plus visual comparison with every screenshot in `assets/screenshots/`. Fix what is in scope and list anything else.

**Acceptance**
- Lighthouse mobile: Performance 90+, Accessibility 100, Best Practices 100, SEO 100 on `/`, `/papers/` and `/papers/dropout/`.
- No axe violations.

---

## One-time deployment setup at M9

1. In Cloudflare Workers and Pages, connect a free Pages project to `GIKSN-RESEARCH/ai-library` on `main`. Apply the build settings and custom domain from `docs/DEPLOY.md`.
2. If M8 enabled the most-requested list, add its optional fine-grained `GITHUB_TOKEN` in Pages. Give the token read access to Discussions in this repository.
3. In Cloudflare Web Analytics, add the site and copy the beacon token into `PUBLIC_CF_BEACON`.
4. Create a Pages deploy hook and save it in the GitHub repo as the secret `CF_PAGES_DEPLOY_HOOK`.

## After launch: adding a paper

Follow `docs/07-content-pipeline.md`. One paper is one pull request: data files, narration, film, poster. Merging it is one Cloudflare build.

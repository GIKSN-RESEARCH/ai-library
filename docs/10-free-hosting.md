# 10 Free hosting and smooth running

AI Library costs nothing to host because it is a static site: every page is built ahead of time into plain HTML, CSS, JavaScript and media files, served from Cloudflare's network. There is no server, no database and no paid API anywhere in the path from a visitor to a page. Everything else runs on free GitHub features.

Limits below were checked in December 2026. Re-check them on the providers' pages before launch; free tiers change.

## What runs where, and what it costs

| Job | Service | Cost | Why it stays free |
|---|---|---|---|
| Hosting the site | Cloudflare Pages (Free plan), connected to the GitHub repo | $0 | Static assets only. No Pages Functions or Workers, so no request quota applies. |
| Domain | `library.giksn.com` (a subdomain of a domain you already own) | $0 extra | One CNAME record. |
| HTTPS, CDN, caching | Cloudflare | $0 | Included with Pages. |
| Analytics | Cloudflare Web Analytics | $0 | Cookieless, so no consent banner either. |
| Source code | GitHub, **public** repository | $0 | |
| Paper requests and voting | GitHub Discussions | $0 | Built into the repo. Upvotes rank requests. |
| Error reports | GitHub Issues with an issue form | $0 | Built into the repo. |
| CI checks, scheduled rebuilds | GitHub Actions on standard runners | $0 | Standard GitHub-hosted runners are free and unlimited for public repositories. Never select a larger runner; those are always paid. |
| Optional MP4 downloads | GitHub Releases attached to the repo | $0 | Keeps large files out of the Pages deploy. |
| Overflow media (only if ever needed) | Cloudflare R2 | $0 within the free tier | 10 GB-month storage, 1 million Class A and 10 million Class B operations a month, no egress fees. |
| Fonts | Self-hosted Geist files | $0 | No Google Fonts requests. |
| Maths | KaTeX rendered at build time | $0 | No KaTeX JavaScript on pages. |
| Films | Remotion Player in the browser | $0 | The visitor's browser draws the film. Remotion is free for individuals and organisations of up to 3 people (see DECISIONS.md). |
| Narration | Google AI Studio text to speech (or similar free tool), run by the team | $0 on the free tier | Generated once per paper, committed as an MP3. |
| Building and writing | Codex or Claude Code on existing subscriptions | Already paid | No API keys anywhere. |

**The repository must be public** for Actions to stay free and for Discussions to work as the public request board. Keep secrets out of it (the only secret is the optional read-only `GITHUB_TOKEN` for the requests list, stored in Cloudflare and GitHub settings, never in code).

## Cloudflare Pages Free plan limits and how the site stays inside them

| Limit | Value | How we stay inside it |
|---|---|---|
| Builds per month | 500 | Deploy only on merges to `main` plus one scheduled rebuild a day (about 30 a month). Turn off preview builds for branches that only change docs (`Build watch paths` in Pages settings: include `apps/`, `packages/`, `content/`). Batch daily paper additions into one PR. |
| Concurrent builds | 1 | Nothing to do; builds are short. |
| Build timeout | 20 minutes | The build only runs Astro (target: under 2 minutes). **Never render films or generate narration in a build.** Posters and OG images are rendered locally and committed. |
| Files per site | 20,000 | About 5 media files per paper; thousands of papers fit. Do not emit one file per transcript line or per frame. |
| Single file size | 25 MiB | Narration MP3 at 96 kbps mono is about 1.5 MB for 2 minutes. MP4 downloads never go in the Pages deploy; they go to GitHub Releases. |
| `_headers` rules | 100 | A handful are needed (see below). |
| `_redirects` | 2,000 static + 100 dynamic | Use for slug changes only. |
| Custom domains per project | 100 | One is needed. |

If the project ever moves to Cloudflare Workers static assets (Cloudflare documents a migration path from Pages), the same rules apply: static assets only, no Worker code on the request path.

## Things that would break "free" (do not add them)

- Server-side rendering, API routes, Pages Functions, Workers or middleware.
- Image optimisation services, video hosting services or on-demand rendering of films.
- Any third-party API that needs a paid key: search, comments, newsletters, TTS at request time, LLM calls at request time.
- A private repository (Actions minutes become metered).
- Larger GitHub Actions runners.
- Hosting MP4 files on Pages.

## Fallback host

GitHub Pages can serve the same `apps/web/dist` folder for free from a public repository if Cloudflare is ever unavailable. Keep the build host-agnostic: no Cloudflare-only features in the HTML, and relative asset URLs from the site root.

## Smooth running

Performance budget and rules (also in AGENTS.md):

| Area | Rule |
|---|---|
| HTML first | Every page is complete, readable HTML from the build. Text appears before any JavaScript runs. |
| JavaScript | Landing page under 100 KB gzipped. Paper page: the player island and the paper's film load on demand (`client:visible` plus a dynamic import per film), so one paper's film never ships with another's page. |
| Featured film on the landing page | Loads only when the browser is idle, after the page has rendered. Poster still with reduced motion or on slow connections (`navigator.connection.saveData`). |
| Fonts | Two variable WOFF2 files, `font-display: swap`, preload the sans file only. |
| Maths | KaTeX renders to HTML at build time; ship the KaTeX CSS and fonts only. |
| Media | Narration loads with `preload="metadata"` until the viewer presses play. Posters are WebP at 1600 x 900, about 40 KB. |
| Caching | `_headers`: `/fonts/*`, `/brand/*`, `/media/*`, `/_astro/*` get `Cache-Control: public, max-age=31536000, immutable`. Put a content hash or version in media filenames when they change (`narration.v2.mp3`). HTML gets `public, max-age=0, must-revalidate`. |
| Third parties | Only the Cloudflare Web Analytics beacon. No other external scripts, iframes or fonts. |
| Film playback | 30 fps on a mid-range phone. Keep per-frame work in the composition light: precompute geometry with `useMemo`, avoid filters such as blur on large areas, avoid layout-triggering properties in animated elements (animate `transform` and `opacity`). |

## Checks that run for free in GitHub Actions

- On every pull request: `pnpm check`, `pnpm build`, `pnpm lint:copy`, a link checker on the built site, and Lighthouse CI against the landing page and the Dropout page with the budgets above.
- Daily: call the Cloudflare Pages deploy hook so the most-requested list refreshes.

## Monthly ten-minute health check

1. Cloudflare dashboard: builds used this month (stay well under 500), any failed deploys.
2. Site size: file count well under 20,000; no file near 25 MiB.
3. Lighthouse scores on the two reference pages still meet the budget.
4. Remotion headcount still within the free licence.

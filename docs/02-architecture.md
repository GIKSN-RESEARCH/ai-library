# 02 Architecture

## Shape

```
              content/papers/<slug>/*.json   (single source of truth for every paper)
                        │
          ┌─────────────┴──────────────┐
          ▼                            ▼
   apps/web (Astro)              packages/films (Remotion)
   static pages, read the        compositions read the same JSON
   JSON through content          (chapters, transcript cue times,
   collections                   results) so film and page never drift
          │                            │
          │  @remotion/player island   │  remotion render
          └──────────► plays film ◄────┘──────────► exports/<slug>.mp4
                        in browser                   (optional download, not hosted)
          │
          ▼
   Cloudflare Pages (static)
```

No server, no database, no API keys needed to build.

## Repository layout

```
.
├── AGENTS.md  DECISIONS.md  README.md
├── package.json                 # pnpm workspace root, shared scripts
├── pnpm-workspace.yaml
├── apps/
│   └── web/                     # Astro site
│       ├── astro.config.mjs     # static output, React integration, sitemap
│       ├── site.config.ts       # site name, URLs, GITHUB_REPO, discussion category, copy constants
│       ├── public/
│       │   ├── fonts/           # Geist woff2 files from assets/fonts
│       │   ├── brand/           # from assets/brand
│       │   ├── media/<slug>/    # narration.mp3, poster.webp, og.png, captions.vtt
│       │   ├── _headers         # cache rules
│       │   └── _redirects
│       └── src/
│           ├── content.config.ts      # collections: papers, topics (Zod from /schemas)
│           ├── layouts/Base.astro     # html, head, fonts, tokens, analytics
│           ├── components/            # .astro components (no JS unless needed)
│           ├── islands/               # React: Player.tsx, PlayerControls.tsx, Search.tsx
│           ├── scripts/               # tiny vanilla TS for tabs, copy link, theatre
│           ├── data/requests.json     # written at build by scripts/fetch-requests.mjs
│           └── pages/
│               ├── index.astro              # landing
│               ├── papers/index.astro       # all papers (same list, filters, ?topic=)
│               ├── papers/[slug].astro      # paper page
│               ├── rss.xml.ts
│               └── 404.astro
├── packages/
│   ├── design/
│   │   ├── tokens.css           # every CSS custom property (see 03-design-system.md)
│   │   ├── base.css             # reset, body, focus ring, small caps, hairlines
│   │   └── film.ts              # the same tokens as TS constants for Remotion
│   └── films/
│       ├── remotion.config.ts
│       └── src/
│           ├── Root.tsx         # registers one composition per paper
│           ├── registry.ts      # slug → lazy import of the site composition (used by the Player)
│           ├── lib/             # motion helpers (ease, ramp, spring, stagger), Tex, assetUrl, Chrome
│           ├── cards/           # reusable shot cards (see 06-film-template.md)
│           └── papers/<slug>/
│               ├── Film.tsx     # 16:9, 1920x1080, 30 fps, plays on the site
│               └── scenes/*.tsx
├── content/
│   ├── topics.json
│   └── papers/<slug>/
│       ├── paper.json           # metadata, status, code, summary, links
│       ├── chapters.json        # chapter titles, start times, sources
│       ├── transcript.json      # caption cues with times (also the narration script)
│       ├── equations.json
│       ├── results.json
│       ├── figures.json
│       ├── terms.json
│       ├── notes.json
│       └── overview.json        # two paragraphs + claims + shows
├── schemas/paper.ts             # Zod schema used by Astro and by the films package
├── scripts/
│   ├── lint-copy.mjs            # fails on em dashes, en dash punctuation, Oxford commas in content and UI strings
│   ├── make-vtt.mjs             # transcript.json → public/media/<slug>/captions.vtt
│   ├── measure-audio.mjs        # reads narration duration, checks it matches the last cue
│   └── fetch-requests.mjs       # top paper requests from GitHub Discussions (optional token)
└── exports/                     # rendered MP4s, gitignored
```

Put the paper data in `content/` at the root (not inside `apps/web`) because both the site and the films read it.

## Key mechanics

### Films in the browser

- `islands/Player.tsx` uses `@remotion/player` with `controls={false}` and draws the AI Library controls itself (see `05-player.md`).
- It loads the paper's composition through `registry.ts` with a dynamic import, so each paper's film code is its own chunk.
- `inputProps` carry: `narration` (on or off), `params` (interactive values such as the Dropout drop probability), `captions: false` (the page draws captions as HTML so they can be toggled and read by screen readers), `theme` (`light` or `dark`).
- Media paths go through `lib/assetUrl.ts`: `staticFile()` while rendering or in Studio, `/media/<slug>/...` when running in the site's Player.
- The Player must use the same exact Remotion version as the films package.

### Single source of timing

`transcript.json` cue times and `chapters.json` start times are set after the narration audio exists (see `07-content-pipeline.md`). The film's scene lengths are derived from chapter start times, so changing narration means re-timing the JSON, not editing scene code.

### Search

Build a small JSON index at build time (title, short title, authors, year, topic, code, summary). Filter on the client. Revisit with Pagefind once there are more than about 200 papers.

### Paper codes

Each paper has a permanent code like `TR-001` (topic code plus a number). Store it in `paper.json`. Never compute it from list order, because adding a paper would renumber others.

### Requests

`scripts/fetch-requests.mjs` runs before the site build. With a fine-grained `GITHUB_TOKEN` that can read Discussions, it pages through the open, unanswered discussions in the paper-request category and writes the five with the most upvotes to the generated `apps/web/src/data/requests.json`. The repository and category default to `site.config.ts`. An absent token or GitHub fetch failure produces an empty list and the site keeps its links to Discussions.

### RSS, sitemap, SEO

- `@astrojs/rss` for `/rss.xml` (published papers only, newest first).
- `@astrojs/sitemap`.
- Per paper: title, description from the summary, canonical URL, OG image `media/<slug>/og.png` (a 1200x630 still rendered from the Film composition), and JSON-LD `VideoObject` whose `citation` points at the paper's arXiv URL.

## Hosting and deploy

- Cloudflare Pages with Git integration. Build command `pnpm build`; output `apps/web/dist`; set the Node version in `.nvmrc`.
- Optional environment variable `GITHUB_TOKEN` for the requests list.
- A GitHub Action on a daily schedule calls a Pages deploy hook so the requests list stays fresh.
- `_headers`: fonts, brand files and `/media/*` get `Cache-Control: public, max-age=31536000, immutable` (use hashed or versioned filenames when they change); HTML gets a short cache.
- Cloudflare Pages has a per-file size limit (check the current limit when deploying; it has been 25 MiB). Narration MP3s at 96 kbps mono are about 1.5 MB for a 2 minute film, well under it. If media outgrows Pages, move `/media` to an R2 bucket on a subdomain without changing paths in content.

## Browser support

Current Chrome, Edge, Firefox and Safari, plus iOS Safari and Android Chrome. The prototypes use `light-dark()`, `color-mix()`, container query units and `:has()`; all are fine in these browsers.

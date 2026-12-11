# 04 Pages

All copy below is final unless marked as a placeholder. Counts and lists are computed from `content/` at build time, never typed in.

## URLs

| URL | Page |
|---|---|
| `/` | Landing |
| `/papers/` | All papers (accepts `?topic=TR` and `?q=...`) |
| `/papers/<slug>/` | Paper page (accepts `?t=<seconds>` and `?embed=1`) |
| `/rss.xml` | Feed of published films |
| `/404` | Not found |

Slugs are short and lower case: `dropout`, `attention`, `flashattention`, `lora`.

---

## Landing `/`

Reference: `reference/prototypes/landing.html`, screenshots `assets/screenshots/landing-desktop-full.png` and `landing-mobile-full.png`.

Sections, top to bottom:

1. **Utility row.** Left: "A GIKSN Research project" (small caps). Centre: the mark, linking home. Right: "GIKSN ↗" (www.giksn.com), "RSS" (`/rss.xml`), "Request a paper →" (the Discussions category URL from `site.config.ts`).
2. **Masthead.** `AI LIBRARY` wordmark. Tagline: "AI research, explained as short animated films. Starting with the papers: the problem, the method, the maths and the results."
3. **Topic tabs.** "All" plus one per topic from `content/topics.json`. Selecting a tab filters the list and scrolls to it.
4. **Find a paper.** Label "Find a paper", search box with placeholder "Search by title, author or year" and a "Search" button. Under it: "Or browse:" then "All papers →" (`/papers/`), "Latest film →" (newest published paper), "Most requested →" (Discussions, sorted by top).
5. **Front page**, three columns:
   - **What this is.** Blurb: "Each film takes one research paper and walks through it in a few minutes: the problem it solves, how the method works, the equations that matter and the results it reports. Under every film sit the equations, every result with its source, a transcript and key terms." Link "Watch the first film →". Stats: Films, In the works, Topics.
   - **Featured.** Kicker `Featured · <code>` plus topic and length tags. The screen plays the featured film muted on a loop with captions on (Player island, loaded when the browser is idle). Reduced motion, Save-Data and browsers without idle callbacks keep the poster visible. The pause button sits beside the kicker, and the whole screen links to the paper page. Then the film headline, the dek and a by line: authors · year · arXiv id · "Watch with sound →". The featured slug is set in `site.config.ts`; default to the newest published paper.
   - **Up next** (the first three "In the works" papers, each with topic · year · "In the works") and **Topics** ("Seven topics. One format." / "Every paper gets the same treatment, so films are easy to compare." then the topic index with counts). The number "Seven" and "07" follow the real topic count.
6. **The list.** Label "The list", heading "All papers", a "Showing N papers" count that updates with the filter. Each row: number, kicker (code, topic tag, film length tag for published), title, summary, meta (year, first author plus "et al." where there are more, status "Watch · 2:08" or "In the works"). No results: 'No paper matches "<query>". Request it on GitHub →'.
   Sidebar: "Under every film" (Equations: Typeset, with sources / Results: Every reported number / Transcript: Click to jump / Key terms: Plain definitions / Notes: Where the paper disagrees with itself). "Requesting a paper" ("Post the paper's link in our GitHub discussions. The most requested papers are made first." / "Open discussions →"). If `requests.json` has entries, add "Most requested": the top 5 with their upvote counts, each linking to its discussion.
7. **Closing.** Headline "Pick the next paper". Two columns: "Requests / Ask on GitHub / Share any paper you want explained. Vote on other requests to move them up the list. / Request a paper →" and "New films / Follow along / Get each new film as it is published, by RSS or from GIKSN Research. / RSS feed → / GIKSN Research ↗".
8. **Footer.** Brand column ("AI LIBRARY" and "AI research, explained as short animated films. A GIKSN Research project."), Topics, Index (All papers, Latest film, Request a paper, RSS), GIKSN (GIKSN Research, About the lab, Privacy Policy, Terms of Use on giksn.com). Bottom row: "© <year> GIKSN Research" and the disclosure line.

Without JavaScript the list shows every paper and the featured screen shows the poster. The tabs and search are hidden.

---

## All papers `/papers/`

The utility row, a compact masthead (wordmark at about half size, no tagline), the topic tabs, the search box and the list section from the landing page, followed by the footer. `?topic=` preselects a tab and `?q=` fills the search. Update the URL with `history.replaceState` as filters change so the view can be shared.

---

## Paper page `/papers/<slug>/`

Reference: `reference/prototypes/paper-dropout.html`, screenshots `paper-desktop.png`, `paper-desktop-full.png`, `paper-mobile-full.png`.

### Top bar
"AI Library" (weight 600, links home) left. Right: "Papers" (`/papers/`), "Request a paper".

### Left rail: Papers
Heading "Papers", a search field ("Search"), and every paper in list order: title clamped to two lines, then "First author et al. · year" and " · Soon" for in-the-works papers. The current paper has the ink dot.

### Centre
1. **Screen** with the player (`05-player.md`). For in-the-works papers, the screen shows a poster: the short title large and "In the works · requested on GitHub" under it.
2. **Captions under the screen** on narrow screens (under 600px), mirroring the live caption.
3. **Details**:
   - h1: the paper's full title.
   - By line: all authors · year · arXiv id.
   - Actions: "Read the paper ↗" (arXiv abstract page), "Copy link to this moment" (copies the URL with `?t=` at the current time; button text changes to "Link copied" for 2 seconds), "Report an error" (opens the GitHub issue form prefilled with the paper slug and the current timestamp).
   - Tabs: **Overview** (two paragraphs, then "What it claims" and "What it shows" lists), **Equations** (lead line, then each equation with heading, KaTeX, explanation and source), **Results** (lead line, results table, then "The paper's figures" list saying which figures are redrawn and which are not reproduced), **Transcript** (every cue with a timestamp button that seeks the player; chapter starts carry the chapter name in bold), **Key terms**, **Notes on the paper** (lead line, then each note). Hide a tab whose data file is empty.
   - Footnote: the paper's `footnote` from `paper.json`, then "Independent, AI-assisted explainer, not reviewed by the authors. Thank you to arXiv for use of its open access interoperability."

Render all tab panels into the HTML (hidden with the `hidden` attribute) so the content is indexable and readable without JavaScript; with JavaScript off, show all panels in sequence with their headings.

### Right rail
1. **Now playing.** The film's short title, then the chapter list with timestamps; clicking a chapter seeks to it; the current chapter shows progress.
2. **Parameters** (only if the paper defines `params`). One row per parameter: label, range input, value. A hint line says which chapters it affects. Changing it updates the Player's `inputProps` live.
3. **Keyboard.** The keyboard map from `05-player.md` as a two-column list.

For in-the-works papers the right rail shows only: "This explainer is being made" / "Papers with the most requests on GitHub get made first." / "Ask for it on GitHub ↗" (link to an existing discussion if `paper.json` has one, otherwise the new-discussion form).

### Head
Title "<Short title>, explained · AI Library". Description: the paper's summary. Canonical URL. OG and Twitter image `/media/<slug>/og.png`. JSON-LD `VideoObject` (name, description, thumbnailUrl, uploadDate = published date, duration ISO 8601, `citation` = arXiv URL) for published papers only.

### Embed mode `?embed=1`
Only the screen, full viewport, no chrome, muted, autoplay, loop, captions on (hidden under 520px wide). Used by the landing page's featured slot if you choose an iframe over a second Player island; the island is preferred.

---

## 404

Utility row, then centred: "No page here" (h1, 38px), "The link may be old or mistyped." and two links: "All papers →" and "Request a paper →". Footer.

---

## RSS `/rss.xml`

Title "AI Library", description from the tagline. One item per published paper: title "<Short title>: <headline>", link to the paper page, description = dek, pubDate = published date.

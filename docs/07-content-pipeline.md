# 07 Content pipeline

How a paper goes from a request to a published page. The team adds papers itself; nobody uploads anything. The AI steps run in Codex or Claude Code on a subscription, inside the repo, never through an API key.

## Status flow

```
requested (GitHub Discussion)  →  in-the-works (paper.json committed)  →  published (film + all data)
```

A paper can sit in "in-the-works" for as long as needed; the site shows it with the request box.

## Step by step

### 1. Pick the next paper
Look at the paper-request discussions sorted by top. Pick by upvotes, then by how much the paper matters. Reply on the discussion with "In the works" and the planned slug.

### 2. Scaffold it
```
pnpm paper:new <arxiv-id> <slug> <topic-code>
```
`scripts/new-paper.mjs` fetches the title, authors, date and abstract from the arXiv API (export.arxiv.org, no key needed), creates `content/papers/<slug>/paper.json` with `status: "in-the-works"`, the next free code for the topic (`TR-004`), and empty data files. Commit and merge: the paper now shows as "In the works".

### 3. Read the paper into a fact sheet (AI-assisted, human-checked)
Open the paper (arXiv HTML version where it exists, otherwise the PDF) in Codex or Claude Code and run the extraction prompt below. It fills the data files. Then a person checks every entry against the paper. **Nothing is published that a person has not checked.**

Extraction prompt (paste with the paper attached or linked):

> Read this paper in full, including appendices and figure captions. Fill these files in `content/papers/<slug>/` to match `schemas/paper.ts`:
> - `overview.json`: two paragraphs in plain words (what problem, what method, what matters), then "What it claims" (3 items) and "What it shows" (3 items, including limits).
> - `equations.json`: every equation the method relies on, in KaTeX. If the paper states something in words, write it as an equation and set `notation: "ours"`. Give the source location (section, appendix, equation number).
> - `results.json`: every result reported as a number, with dataset, setting, value as printed and location (table, figure, section). Say whether lower or higher is better.
> - `figures.json`: every figure, with whether its values are stated in the text or tables (so it can be redrawn) or not (so it is described and linked, not reproduced).
> - `terms.json`: 5 to 8 key terms with one-sentence plain definitions.
> - `notes.json`: places where the paper contradicts itself, where text and formulas disagree or where an important claim holds only under a condition.
> Rules: never invent a number; copy values exactly as printed; mark anything uncertain with `"check": true`; no em dashes; no Oxford commas; British spelling.

### 4. Write the film plan and script
Using the chapter arc in `06-film-template.md`, write `chapters.json` (titles and source notes) and `transcript.json` (the narration script as caption cues, times left at 0 for now). Each chapter: what the viewer sees, what the narrator says, which numbers appear and where they come from. Keep sentences short; one idea per cue.

### 5. Record narration
Generate the narration per chapter with Google AI Studio text to speech in the house voice. Join, measure and write the real start times into `chapters.json` and `transcript.json`. Save `apps/web/public/media/<slug>/narration.mp3`. Run `pnpm check:audio <slug>`.

### 6. Build the film
Create `packages/films/src/papers/<slug>/Film.tsx` from shot cards. Scene lengths come from the chapter times. Register it in `Root.tsx` and `registry.ts`. Preview in `pnpm films:studio`.

### 7. Check the film
Run the checks in `06-film-template.md` (stills, facts, parameters, playback, sync).

### 8. Poster and OG image
```
pnpm films:still <slug> <frame>   # writes poster.webp and og.png into public/media/<slug>/
```

### 9. Publish
Set `status: "published"`, `published` (date), `length` (m:ss) and `headline`/`dek` in `paper.json`. Run `pnpm check` and `pnpm build`, open a pull request, check the Cloudflare preview deploy on desktop and phone, merge. Reply on the GitHub discussion with the link and close it as answered.

## Publish checklist

- [ ] Every number on the page and in the film is in the paper, copied as printed, with its location.
- [ ] Every `"check": true` flag has been resolved and removed.
- [ ] Illustrative and schematic visuals are labelled.
- [ ] Figures are redrawn only from stated values; others are described and linked.
- [ ] Captions match narration; chapters seek correctly.
- [ ] Poster and OG image present; page passes `pnpm check`.
- [ ] Footnote in `paper.json` says what was redrawn and what is schematic.
- [ ] Copy has no em dashes or Oxford commas (`pnpm lint:copy`).

## Corrections

"Report an error" opens a GitHub issue with the paper slug and timestamp filled in. Fix the data file (and the film if needed), note the fix in `paper.json` `corrections` with the date, and link the issue. Corrections ship like any other change.

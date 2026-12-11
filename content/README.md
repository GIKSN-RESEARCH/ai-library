# Content

- `topics.json`: the seven topics and their codes.
- `order.json`: the order papers appear in lists (newest additions go where you want them; the paper code never changes).
- `papers/<slug>/`: one folder per paper. Shapes are defined in `schemas/paper.ts`.

`dropout/` is complete and is the model for every published paper: `paper.json`, `overview.json`, `chapters.json`, `transcript.json`, `equations.json`, `results.json`, `figures.json`, `terms.json`, `notes.json`. Its data was checked against arXiv 1207.0580 v1 and matches the approved prototype.

The other eight folders hold `paper.json` only, with `status: "in-the-works"`. Their titles, authors and arXiv ids were typed in by hand; refresh them from the arXiv API with `pnpm paper:new <arxiv-id> <slug> <topic> --refresh` before any of them is published.

Media for a paper lives in `apps/web/public/media/<slug>/` (narration, poster, OG image, captions), not here. The Dropout poster can be made from `assets/stills/idea.webp` until the film is ported.

# 06 Film template

One film system for every paper. Each paper's film is a single Remotion composition, built from shared shot cards, the tokens in `packages/design/film.ts` and the paper's own data files.

| Composition | Canvas | Where it goes |
|---|---|---|
| `<slug>` | 1920 x 1080, 30 fps | Plays on the paper page through the Player. Can also render to MP4 as an optional download. |

The reference is the Dropout film in `reference/prototypes/paper-dropout.html`. Its script block draws the whole film as a function of time in an SVG engine, scene by scene. Port it to Remotion as the first film, keeping the scenes, timing, motion and wording. The comment at the top of the script ("everything is a function of time") is the same model Remotion uses, so the port is mostly mechanical.

## Chapter structure

Every film follows this arc. Merge or skip chapters when the paper has nothing for them; never pad. The Dropout film's chapters are listed for comparison.

| # | Chapter | Job | Typical length | Dropout |
|---|---|---|---|---|
| 0 | Title | Paper name, year, authors, one line on why it matters | 5 to 8 s | Dropout |
| 1 | The problem | What was broken or slow before | 10 s | The problem |
| 2 | The cause | Why it happens | 10 s | Co-adaptation |
| 3 to 5 | The method | How it works, one mechanism per chapter | 10 to 15 s each | The mask, Survivors learn, Weight cap |
| 6 | Training recipe | Data, schedule, hyperparameters that matter | 10 to 15 s | Training recipe |
| 7 | Inference | What changes at test time, if anything | 10 s | Test time |
| 8 | Why it works | The argument or the maths behind it | 10 to 15 s | Why it works |
| 9 | Results | Headline numbers against the previous best, redrawn from the paper | 10 to 15 s | MNIST results |
| 10 | Breadth | Results across benchmarks, ablations | 10 to 15 s | Across benchmarks |
| 11 | Credit | Paper citation and AI Library mark | 4 s | (end of Across benchmarks) |

Total: 2 to 4 minutes.

## Frame chrome

Chapter name top left in `mute` at 26px. "<Short title> · <year>" top right in `mute`. Nothing else stays on screen. The player draws captions and controls as HTML over the bottom of the film, so keep the bottom 150px free of anything essential.

## Visual rules

- Monochrome from `packages/design/film.ts`. The film draws on `bg` (`#F5F5F6`, the screen colour) and switches to the dark palette through the `theme` prop.
- Geist for text, Geist Mono for data labels, KaTeX for every equation.
- Minimum sizes on the 1920 x 1080 canvas: labels 26px, body 32px, equations 40px.
- **One main motion per shot.** Secondary elements settle before the next move starts.
- **Hold every finished state** long enough to read it out loud once (at least 1.5 seconds), and end every chapter on a readable hold.
- **Only the paper's numbers.** Every number on screen exists in `results.json`, `equations.json` or the chapter's source note. Anything drawn to explain an idea but not taken from the paper (a schematic error curve, example weights) carries a small "Schematic" or "Illustrative" pill, as the Dropout film's error chart does.
- Charts say where their numbers come from.
- Deterministic: no `Math.random()`, no `Date`, no CSS transitions or animations. Everything is a function of the frame. Use a seeded random helper.
- No 3D transforms (perspective, rotateX) on elements at rest; they can make elements blink out for single frames when rendering. Apply them only while an element moves.
- Camera moves are rare and slow.

## Interactive parameters

A film may expose parameters that viewers can change while watching (Dropout: the drop probability). They arrive in `inputProps.params`, with defaults from `paper.json`. Rules:
- The parameter changes the picture only, never the narration or captions, which describe the paper's own setting.
- The film must look right for every allowed value.
- List the chapters it affects in `paper.json` so the page can say so.

## Shot cards

Reusable, parameterised components in `packages/films/src/cards/`. Each takes data and timing props and knows nothing about a specific paper. Build these from the Dropout scenes first, then add more only when a paper needs a picture none of them can make.

| Card | What it draws | Dropout scene it comes from |
|---|---|---|
| `TitleCard` | Large title letter by letter, full paper title, authors and arXiv id | Title |
| `CurveChart` | Axes, drawn curves, a shaded gap, labels and a "Schematic" pill | The problem |
| `Network` | Layers of units and edges; units can drop, links can highlight, signals can flow forward and back | Co-adaptation, The mask, Survivors learn, Test time |
| `VectorCap` | A vector growing past a circular cap and being scaled back | Weight cap |
| `ScheduleChart` | Learning-rate and momentum curves from stated values, with marked points | Training recipe |
| `Ensemble` | Many thinned networks collapsing into one averaged network | Why it works |
| `ResultBars` | Bars from the paper's numbers with before and after values that count | MNIST results, Across benchmarks |
| `FormulaCard` | A KaTeX equation that writes in, with terms highlighted and labelled | Any chapter with an equation |
| `Lockup` | Citation line and the AI Library mark | Credit |

## Narration

1. Write the script as `transcript.json` cues (one sentence or clause each). The Dropout captions in the prototype are the model for tone and density.
2. Generate narration with Google AI Studio text to speech (or a similar free tool) in one consistent voice for all films: calm, unhurried, about 150 words a minute. One file per chapter.
3. Join the chapter files with 0.4 seconds of silence between chapters, then set the chapter start times and cue times from the real audio. `scripts/measure-audio.mjs` checks the last cue ends before the audio does.
4. Export mono MP3 at 96 kbps, loudness about -16 LUFS integrated with true peak no higher than -1.5 dBTP. A two minute film is about 1.5 MB.
5. No background music on the site.

Dropout uses the macOS Daniel voice and keeps the prototype’s chapter and caption times.

## Rendering (optional downloads and posters)

```
pnpm films:studio                 # preview every film
pnpm films:still dropout 120      # settled title as PNG, poster and OG image
pnpm films:render dropout         # exports/dropout.mp4, captions burnt in
```

- Render with `--gl=swangle` (more reliable in headless Chrome).
- H.264, yuv420p, CRF 18, 30 fps, `+faststart`.
- Poster: the frame where the title is fully drawn, saved as `apps/web/public/media/<slug>/poster.webp` at 1600 x 900. OG image: the same frame cropped to 1200 x 630 as `og.png`.

Rendering happens on your machine. Nothing renders on a server, which is part of what keeps hosting free.

## Quality checks before a film ships

1. **Stills first.** Render the busiest frame of every chapter at full size and look at each. Check for overlaps, clipped text and anything under the minimum sizes.
2. **Facts.** Walk through every number and claim against the paper with `results.json` open.
3. **Every parameter value.** Scrub the affected chapters at the minimum, default and maximum values.
4. **Playback.** Play the whole film in the site's Player on a mid-range phone. It must hold 30 fps.
5. **Sync.** Captions within 150ms of narration.

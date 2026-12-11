# Prototypes

The approved designs, as single HTML files. Open them in a browser. They are the reference for look and behaviour, not code to copy into the build.

- `landing.html`: the landing page. Its featured screen embeds `paper-dropout.html?embed=1`.
- `paper-dropout.html`: the paper page with the Dropout film running in an SVG engine (the script block). The film is the spec for the Remotion port in milestone M6.

Things that differ in the real build:

| In the prototype | In the build |
|---|---|
| CSS variables named `--blue` and `--blue2` | Legacy names for the accent. The accent is `#0B0B0C`; use the tokens in `packages/design/tokens.css`. |
| Geist and KaTeX loaded from Google Fonts and cdnjs | Self-hosted fonts; KaTeX rendered at build time |
| Paper list and data written into the page script | Read from `content/` through content collections |
| Narration preview uses the browser's built-in voice | A recorded narration MP3 per paper |
| Film drawn by a hand-written SVG engine | Remotion composition played by `@remotion/player` |
| Links to `https://github.com/` and `#` | Real URLs from `apps/web/site.config.ts` |
| One-file CSS with all component styles | Component styles next to each component, tokens shared |

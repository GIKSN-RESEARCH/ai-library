# 05 Player

The player is a React island that wraps `@remotion/player` with `controls={false}` and draws its own YouTube-style controls in the AI Library style. Reference for look and behaviour: the `.screen` block in `reference/prototypes/paper-dropout.html` (open it, press play, try every control and key).

## Structure

```
.screen  (16:9, --scr, radius 4px, role="region" aria-label="Explainer video player")
├── Remotion <Player> (fills the frame; acknowledgeRemotionLicense while the free licence applies)
├── caption <p aria-live="polite">
├── poster (before the film chunk loads, for in-the-works papers, on load error)
├── scrim (covers the control strip and fades with it)
└── controls
    ├── seek bar (role="slider")
    └── control bar: [play] [next chapter] [volume] time · chapter ........ [CC] [settings] [theatre] [full screen]
```

## Controls

| Control | Behaviour |
|---|---|
| Seek bar | One segment per chapter, 3px gaps, 3px high (5px on hover or focus). Filled part in ink. A 13px knob appears on hover. Hover shows a tooltip with the time and chapter name. Click or drag to seek; supports pointer and touch. |
| Play / Pause | Toggles. Icon swaps. At the end it becomes Replay. Label "Play (k)" / "Pause (k)". |
| Next chapter | Seeks to the next chapter start. Disabled in the last chapter. Label "Next chapter (n)". |
| Volume | Mute button plus a slider that opens on hover or focus (0 to 1, step .05). Label "Mute voice (m)". |
| Time | `0:52 / 2:08` in tabular figures, then `· <chapter name>` (hidden under 560px). |
| CC | Toggles captions. When on, a 2px ink underline sits under the icon. `aria-pressed`. |
| Settings | Menu above the bar: Speed (segmented 0.75×, 1×, 1.25×, 1.5×, 2×), Narration (switch), Loop this chapter (switch). Closes on Escape, outside click or choosing. Focus returns to the button. |
| Theatre | Moves the screen into a full-width band above the three columns, height capped so the whole screen fits the viewport (`max-width: calc((100vh - 120px) * 16 / 9)`), band background `--hov`. Hidden under 980px. `aria-pressed`. |
| Full screen | Fullscreen API on the `.screen` element, with the webkit prefix. On iPhone, where element full screen is not available, fall back to a fixed full-viewport overlay with the same controls and a close button. |

Controls and scrim show when paused, on pointer movement or when anything inside has keyboard focus; they hide after 2.5 seconds without movement while playing. The cursor hides with them.

At widths of 600px and below, the controls occupy a strip below the picture. Full screen uses the overlay.

Clicking the film toggles play. Double-clicking toggles full screen.

## Keyboard

Active when focus is anywhere on the page except text inputs.

| Key | Action |
|---|---|
| K or Space | Play or pause |
| J and L | Back or forward 10 seconds |
| Left and Right (on the seek bar) | Back or forward 5 seconds |
| Home and End (on the seek bar) | Start or end |
| N and P | Next or previous chapter |
| C | Captions |
| M | Mute narration |
| T | Theatre mode |
| F | Full screen |
| 0 to 9 | Jump to 0% to 90% |
| Escape | Close the settings menu, leave theatre or full screen |

Show this map in the right rail (the first seven rows are enough there).

## Captions

- Source: `transcript.json` cues. The current cue is the last one whose start time is at or before the current time.
- Drawn as HTML over the film, centred, max 76% width, `font-size: clamp(12px, 1.7cqw, 21px)`, ink with a soft `--scr` text shadow so they read over any frame. 6% from the bottom, lifting to 15% while controls show.
- Under 600px wide they move under the screen as plain text (`.cap2`) so they never cover the film on a phone.
- The composition itself receives `captions: false` on the site. MP4 exports burn captions in (see `06-film-template.md`).
- Also write `captions.vtt` at build time for anyone downloading the film.

## Narration and sound

- Narration is an `<Audio>` inside the composition, at `/media/<slug>/narration.mp3`.
- The Narration switch passes `narration: false` in `inputProps`, which sets the narration track's volume to 0 and leaves sound effects alone.
- The volume slider uses the Player's volume methods.
- The site films have no background music by default (`DECISIONS.md`).

## Parameters

If `paper.json` defines `params`, the right rail renders a control for each, and the current values go into `inputProps.params`. The film reads them and redraws live. Dropout has one: `dropProbability`, range 0.1 to 0.9, step 0.1, default 0.5, affecting "The mask", "Survivors learn" and "Why it works". Captions and narration still describe the paper's own setting (0.5); the hint under the slider says so.

## Deep links and state

- `?t=83` seeks to 83 seconds on load and leaves the film paused with controls visible.
- "Copy link to this moment" writes the canonical URL with `?t=<whole seconds>`.
- Transcript timestamps and chapter buttons seek and start playback.
- Remember speed, captions on or off, narration on or off and volume in `localStorage`, wrapped in `try/catch`; fall back to defaults if storage is unavailable.
- Update `navigator.mediaSession` with the title, "AI Library" as artist, the poster as artwork and play, pause, seek handlers.

## Loading and errors

1. Server-rendered HTML shows the poster (`/media/<slug>/poster.webp`) and the controls in a disabled state, so the layout never jumps.
2. The island hydrates with `client:visible`, then dynamically imports the composition from `registry.ts`.
3. When the chunk is ready, swap the poster for the Player at the requested frame.
4. If the import fails, keep the poster and show: "The film could not load. Reload the page, or read the transcript below." The details still work.

## Mapping to the Remotion Player

| Need | Remotion Player feature |
|---|---|
| Play, pause, toggle | `playerRef.play()`, `pause()`, `toggle()` |
| Current time | `playerRef.getCurrentFrame()` plus the `frameupdate` event |
| Seek | `playerRef.seekTo(frame)` |
| Volume and mute | `setVolume()`, `getVolume()`, `mute()`, `unmute()`, `isMuted()` |
| Full screen | Handle it on `.screen` yourself so the custom controls stay visible (do not use the Player's own full screen) |
| Speed | `playbackRate` prop |
| End | `ended` event |
| Live parameters | `inputProps` prop, memoised |
| Featured muted preview | `autoPlay`, `loop`, initially muted, `controls={false}` |

Check these names against the current Remotion docs when building; adjust if the API has changed.

## Acceptance checks

- Every control works by mouse, touch and keyboard. Every button has an accessible name.
- Seeking by dragging stays smooth (no React re-render of the whole page per frame; keep frame state inside the controls component).
- Captions match narration within 150ms.
- Theatre and full screen keep the film's 16:9 ratio with no letterbox colour other than `--scr`.
- Leaving and re-entering the tab does not desync audio.
- On a mid-range Android phone the Dropout film plays at 30 fps without dropped frames for its whole length.

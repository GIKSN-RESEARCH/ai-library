import type { FilmCue } from './timing';

function timestamp(seconds: number) {
  const ms = Math.round(seconds * 1000);
  const clock = [Math.floor(ms / 3600000), Math.floor(ms / 60000) % 60, Math.floor(ms / 1000) % 60];
  return `${clock.map((value) => String(value).padStart(2, '0')).join(':')}.${String(ms % 1000).padStart(3, '0')}`;
}

export function renderVtt(cues: readonly FilmCue[], duration: number) {
  const captions = cues.map((cue, index) => {
    const end = cues[index + 1]?.t ?? duration;
    return `${index + 1}\n${timestamp(cue.t)} --> ${timestamp(end)}\n${cue.text}\n`;
  });
  return `WEBVTT\n\n${captions.join('\n')}`;
}

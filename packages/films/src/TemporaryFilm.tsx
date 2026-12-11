import { AbsoluteFill, Html5Audio, useCurrentFrame, useVideoConfig } from 'remotion';
import { FILM_COLOURS, FONTS, SAFE } from '@ai-library/design/film';
import type { FilmInput } from './registry';
import { chapterStart, cueStart, indexAt } from './timing';

export function TemporaryFilm({
  chapters, transcript, shortTitle, year, theme, captions, narration, narrationSrc,
}: FilmInput) {
  const { fps } = useVideoConfig();
  const time = useCurrentFrame() / fps;
  const chapter = chapters[indexAt(chapters, time, chapterStart)]?.title ?? shortTitle;
  const caption = captions ? transcript[indexAt(transcript, time, cueStart)]?.text : undefined;
  const tone = FILM_COLOURS[theme];

  return (
    <AbsoluteFill style={{ background: tone.bg, color: tone.ink, fontFamily: FONTS.sans }}>
      <div style={{
        position: 'absolute', inset: `${SAFE.top}px ${SAFE.x}px auto`, display: 'flex',
        justifyContent: 'space-between', color: tone.mute, fontSize: 38, fontWeight: 500,
      }}>
        <span>{chapter}</span>
        <span>{shortTitle} · {year}</span>
      </div>
      <div style={{
        position: 'absolute', inset: `0 ${SAFE.x}px ${SAFE.bottom}px`, display: 'grid',
        placeItems: 'center', textAlign: 'center', textWrap: 'balance', fontSize: 150,
        fontWeight: 700, lineHeight: 1.05, letterSpacing: '-0.035em',
      }}>
        {chapter}
      </div>
      {caption && (
        <span style={{
          position: 'absolute', inset: 'auto 12% 6%', textAlign: 'center', fontSize: 42,
        }}>{caption}</span>
      )}
      {narrationSrc && <Html5Audio src={narrationSrc} volume={narration ? 1 : 0} />}
    </AbsoluteFill>
  );
}

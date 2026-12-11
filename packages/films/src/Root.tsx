import { Composition } from 'remotion';
import { CANVAS } from '@ai-library/design/film';
import paper from '../../../content/papers/dropout/paper.json';
import chapters from '../../../content/papers/dropout/chapters.json';
import transcript from '../../../content/papers/dropout/transcript.json';
import { TemporaryFilm } from './TemporaryFilm';
import type { FilmInput } from './registry';
import { parseDuration } from './timing';

const input: FilmInput = {
  shortTitle: paper.shortTitle,
  year: paper.year,
  chapters,
  transcript,
  theme: 'light',
  captions: true,
  narration: false,
  params: Object.fromEntries(paper.params.map(({ id, default: value }) => [id, value])),
};

export function RemotionRoot() {
  return (
    <Composition
      id={paper.slug}
      component={TemporaryFilm}
      defaultProps={input}
      durationInFrames={parseDuration(paper.length) * CANVAS.fps}
      {...CANVAS}
    />
  );
}

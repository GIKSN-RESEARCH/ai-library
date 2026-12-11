import { Composition, staticFile } from 'remotion';
import { CANVAS } from '@ai-library/design/film';
import paper from '../../../content/papers/dropout/paper.json';
import chapters from '../../../content/papers/dropout/chapters.json';
import transcript from '../../../content/papers/dropout/transcript.json';
import { DropoutFilm } from './papers/dropout/Film';
import type { FilmInput } from './registry';
import { parseDuration } from './timing';

const input: FilmInput = {
  shortTitle: paper.shortTitle,
  year: paper.year,
  chapters,
  transcript,
  theme: 'light',
  captions: true,
  narration: true,
  narrationSrc: staticFile('media/dropout/narration.mp3'),
  params: Object.fromEntries(paper.params.map(({ id, default: value }) => [id, value])),
};

function ExportDropout(props: FilmInput) {
  return (
    <>
      <style>{`
        @font-face {
          font-family: Geist;
          src: url("${staticFile('fonts/Geist-Variable.woff2')}") format("woff2");
          font-weight: 100 900;
        }
        @font-face {
          font-family: "Geist Mono";
          src: url("${staticFile('fonts/GeistMono-Variable.woff2')}") format("woff2");
          font-weight: 100 900;
        }
      `}</style>
      <DropoutFilm {...props} />
    </>
  );
}

export function RemotionRoot() {
  return (
    <Composition
      id={paper.slug}
      component={ExportDropout}
      defaultProps={input}
      durationInFrames={parseDuration(paper.length) * CANVAS.fps}
      {...CANVAS}
    />
  );
}

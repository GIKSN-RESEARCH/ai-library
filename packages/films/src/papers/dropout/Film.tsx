import { useMemo } from 'react';
import { AbsoluteFill, Html5Audio, useCurrentFrame, useVideoConfig } from 'remotion';
import { FILM_COLOURS, FONTS, SAFE } from '@ai-library/design/film';
import paper from '../../../../../content/papers/dropout/paper.json';
import { Lockup } from '../../cards/Lockup';
import { Label, SCALE, VIEW, type Palette } from '../../cards/stage';
import { TitleCard } from '../../cards/TitleCard';
import { progress } from '../../motion';
import type { FilmInput } from '../../registry';
import { chapterStart, cueStart, indexAt } from '../../timing';
import { Problem, TrainingRecipe, WeightCap } from './method-scenes';
import { buildNetworkExamples } from './network-data';
import { CoAdaptation, Mask, Survivors, TestTime, WhyItWorks } from './network-scenes';
import { Benchmarks, MnistResults } from './result-scenes';

const probabilityConfig = paper.params[0];
const paperSurvivors = buildNetworkExamples(probabilityConfig.default).survivors;
const arxiv = 'arXiv ' + paper.arxiv.id;
const surnames = paper.authors.map((author) => author.split(' ').at(-1)).join(', ');

type Shot = { time: number; duration: number; colours: Palette; probability: number;
  examples: ReturnType<typeof buildNetworkExamples> };

const shots = [
  ({ time, duration, colours }: Shot) => (
    <TitleCard time={time} duration={duration} colours={colours} title={paper.shortTitle}
      subtitle={paper.title} credit={surnames + ' · ' + arxiv} />
  ),
  Problem,
  CoAdaptation,
  Mask,
  Survivors,
  WeightCap,
  TrainingRecipe,
  ({ time, colours }: Shot) => <TestTime time={time} colours={colours} survivors={paperSurvivors} />,
  WhyItWorks,
  MnistResults,
  Benchmarks,
];

export function DropoutFilm({
  shortTitle, year, chapters, transcript, theme, captions, narration, narrationSrc, params,
}: FilmInput) {
  const { fps, durationInFrames } = useVideoConfig();
  const time = useCurrentFrame() / fps;
  const chapterIndex = Math.max(0, indexAt(chapters, time, chapterStart));
  const chapter = chapters[chapterIndex];
  const local = time - (chapter?.start ?? 0);
  const duration = (chapters[chapterIndex + 1]?.start ?? durationInFrames / fps) - (chapter?.start ?? 0);
  const creditStart = durationInFrames / fps - 4;
  const chrome = chapterIndex === 0 ? 0 : 1 - progress(time, creditStart - 0.6, creditStart);
  const labelIn = progress(local, 0, 0.5);
  const colours = FILM_COLOURS[theme];
  const value = params[probabilityConfig.id];
  const probability = Number.isFinite(value)
    ? Math.min(probabilityConfig.max, Math.max(probabilityConfig.min, value))
    : probabilityConfig.default;
  const examples = useMemo(() => buildNetworkExamples(probability), [probability]);
  const Shot = shots[chapterIndex];
  const caption = captions ? transcript[indexAt(transcript, time, cueStart)]?.text : undefined;

  return (
    <AbsoluteFill style={{
      backgroundColor: colours.bg, color: colours.ink, fontFamily: FONTS.sans,
    }}>
      <svg width="100%" height="100%" viewBox={'0 0 ' + VIEW.width + ' ' + VIEW.height}
        fill={colours.ink} aria-hidden="true">
        <g fill={colours.mute} opacity={chrome}>
          <Label x={SAFE.x * SCALE} y={SAFE.top * SCALE + (1 - labelIn) * 10}
            textAnchor="start" opacity={labelIn} fontWeight={500}>{chapter?.title}</Label>
          <Label x={VIEW.width - SAFE.x * SCALE} y={SAFE.top * SCALE} textAnchor="end" opacity={0.9}>
            {shortTitle} · {year}
          </Label>
        </g>
        {time >= creditStart ? (
          <Lockup time={time - creditStart} title={shortTitle} colours={colours} theme={theme}
            citation={paper.authors[0].split(' ').at(-1) + ' et al. · ' + year + ' · ' + arxiv} />
        ) : (
          Shot && <Shot time={local} duration={duration} colours={colours} probability={probability} examples={examples} />
        )}
      </svg>
      {caption && (
        <div style={{
          position: 'absolute', inset: 'auto 12% 6%', textAlign: 'center',
          fontSize: 42, lineHeight: 1.35, textWrap: 'balance',
        }}>{caption}</div>
      )}
      {narrationSrc && (
        <Html5Audio src={narrationSrc} volume={narration ? 1 : 0} acceptableTimeShiftInSeconds={0.12} />
      )}
    </AbsoluteFill>
  );
}

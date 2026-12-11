import { staticFile } from 'remotion';
import type { FilmTheme } from '@ai-library/design/film';
import { progress } from '../motion';
import { Overlay, type Palette } from './stage';

export function Lockup({ time, title, citation, colours, theme }: {
  time: number; title: string; citation: string; colours: Palette; theme: FilmTheme;
}) {
  const titleIn = progress(time, 0.2, 1);
  const creditIn = progress(time, 0.6, 1.4);
  const mark = staticFile(theme === 'dark' ? 'brand/mark-white.svg' : 'brand/mark.svg');

  return (
    <g>
      <Overlay x={800} y={410 + (1 - titleIn) * 20} size={120} opacity={titleIn}
        style={{ fontWeight: 700, letterSpacing: '-.05em' }}>{title}</Overlay>
      <Overlay x={800} y={520} size={24} opacity={creditIn}
        style={{ color: colours.mute }}>{citation}</Overlay>
      <image href={mark} x={792.5} y={577} width={15} height={25} opacity={creditIn} />
    </g>
  );
}

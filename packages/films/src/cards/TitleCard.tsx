import { inOut, progress } from '../motion';
import { Overlay, TYPE, type Palette } from './stage';

export function TitleCard({ time, duration, title, subtitle, credit, colours }: {
  time: number; duration: number; title: string; subtitle: string; credit: string; colours: Palette;
}) {
  const exit = progress(time, duration - 0.8, duration, inOut);
  const subtitleIn = progress(time, 1.1, 1.9);
  const creditIn = progress(time, 1.5, 2.3);

  return (
    <g>
      <Overlay x={800} y={380 - exit * 40} size={210} opacity={1 - exit}
        scale={1 - exit * 0.06} style={{
          fontWeight: 700, letterSpacing: '-.055em', overflow: 'hidden',
          padding: '0 .04em', lineHeight: 1.1,
        }}>
        {[...title].map((letter, index) => {
          const reveal = progress(time, 0.25 + index * 0.06, 1.05 + index * 0.06);
          return <span key={index} style={{
            display: 'inline-block', transform: 'translateY(' + (1 - reveal) * 105 + '%)',
          }}>{letter === ' ' ? '\u00a0' : letter}</span>;
        })}
      </Overlay>
      <Overlay x={800} y={530 + (1 - subtitleIn) * 16 - exit * 40} size={30}
        opacity={subtitleIn * (1 - exit)}
        style={{ color: colours.ink, fontWeight: 500 }}>{subtitle}</Overlay>
      <Overlay x={800} y={590 + (1 - creditIn) * 16 - exit * 40} size={TYPE.label}
        opacity={creditIn * (1 - exit)} style={{ color: colours.mute }}>{credit}</Overlay>
    </g>
  );
}

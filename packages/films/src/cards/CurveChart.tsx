import { back, clamp, inOut, progress } from '../motion';
import { Badge, DrawnPath, Label, Overlay, TYPE, type Palette } from './stage';

type Curve = { path: string; label: string; y: number; start: number; end: number };

export function CurveChart({ time, opacity, colours, axes, curves, gap, axisTitle, annotation }: {
  time: number; opacity: number; colours: Palette; axes: string; curves: Curve[]; gap: string;
  axisTitle: string; annotation: { x: number; y: number; text: string };
}) {
  const note = progress(time, 5.2, 5.9, back);
  return (
    <g opacity={opacity}>
      <path d={gap} fill={colours.ink} opacity={0.16 * progress(time, 4.4, 5.4)} />
      <DrawnPath d={axes} stroke={colours.mute} strokeWidth={2}
        drawn={progress(time, 0.2, 1.2, inOut)} />
      {curves.map(({ path, label, y, start, end }) => (
        <g key={label}>
          <DrawnPath d={path} stroke={colours.ink} strokeWidth={5}
            drawn={progress(time, start, end, inOut)} />
          <Label x={1270} y={y} textAnchor="end" size={24}
            opacity={progress(time, end - 0.4, end + 0.2)}>{label}</Label>
        </g>
      ))}
      <g opacity={progress(time, 1, 1.6)}>
        <Label x={800} y={700} fill={colours.mute}>{axisTitle}</Label>
        <Badge x={385} y={186} text="Schematic" colours={colours} />
      </g>
      <Overlay {...annotation} size={TYPE.body} opacity={clamp(note)} scale={0.7 + 0.3 * note}
        style={{
          background: colours.ink, color: colours.bg, fontWeight: 600,
          padding: '.35em .8em', borderRadius: 99,
        }}>{annotation.text}</Overlay>
    </g>
  );
}

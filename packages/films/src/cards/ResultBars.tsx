import { clamp, progress } from '../motion';
import { Label, TYPE, type Palette } from './stage';

export type ResultRow = {
  label: string;
  value: number;
  display: string;
  highlight: boolean;
  y: number;
  height: number;
  reveal: number;
};

export function ResultBars({ x, width, max, rows, colours, time, opacity, duration = 0.9 }: {
  x: number; width: number; max: number; rows: readonly ResultRow[]; colours: Palette;
  time: number; opacity: number; duration?: number;
}) {
  return (
    <g fill={colours.ink}>
      {rows.map(({ label, value, display, highlight, y, height, reveal }) => {
        const amount = progress(time, reveal, reveal + duration) * opacity;
        const length = value / max * width * amount;
        if (amount <= 0) return null;

        return (
          <g key={label}>
            <rect x={x} y={y - height / 2} width={length} height={height} rx={3}
              fill={highlight ? colours.ink : colours.mute} opacity={highlight ? 1 : 0.32} />
            <Label x={x - 14} y={y} size={TYPE.label} textAnchor="end"
              opacity={clamp(amount * 3)}>{label}</Label>
            <Label x={x + length + 12} y={y} size={TYPE.label} textAnchor="start"
              opacity={clamp(amount * 2 - 1)} data fontWeight={600}>{display}</Label>
          </g>
        );
      })}
    </g>
  );
}

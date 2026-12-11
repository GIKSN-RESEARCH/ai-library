import { DrawnPath, Label, type Palette } from './stage';

export function ScheduleChart({ x, y, width, height, label, endLabel, marker, path, drawn,
  labelOpacity, colours }: {
  x: number; y: number; width: number; height: number; label: string; endLabel: string;
  marker?: { fraction: number; label: string }; path: string; drawn: number;
  labelOpacity: number; colours: Palette;
}) {
  const baseline = y + height;
  return (
    <g>
      <path d={'M' + x + ' ' + y + 'V' + baseline + 'H' + (x + width)}
        stroke={colours.mute} strokeWidth={2} fill="none" />
      <DrawnPath d={path} stroke={colours.ink} strokeWidth={5} drawn={drawn} />
      <g opacity={labelOpacity} fill={colours.mute}>
        <Label x={x + 20} y={y - 14} textAnchor="start">{label}</Label>
        <Label x={x} y={baseline + 28} data>0</Label>
        <Label x={x + width} y={baseline + 28} textAnchor="end" data>{endLabel}</Label>
        {marker && (
          <g transform={'translate(' + (x + width * marker.fraction) + ' 0)'}>
            <path d={'M0 ' + (y + 10) + 'V' + baseline} fill="none"
              stroke={colours.mute} strokeWidth={1.5} strokeDasharray="5 6" />
            <Label y={baseline + 28} data>{marker.label}</Label>
          </g>
        )}
      </g>
    </g>
  );
}

import type { Palette } from './stage';

export function VectorCap({ x, y, radius, length, angle, colours }: {
  x: number; y: number; radius: number; length: number; angle: number; colours: Palette;
}) {
  const radians = -angle * Math.PI / 180;
  const point = (distance: number) => ({
    x: x + Math.cos(radians) * distance,
    y: y + Math.sin(radians) * distance,
  });
  const tip = point(length);
  const inside = point(Math.min(length, radius));
  const overshoot = length > radius + 1;

  return (
    <g>
      <path d={'M' + (x - 240) + ' ' + y + 'H' + (x + 240)
        + 'M' + x + ' ' + (y - 240) + 'V' + (y + 240)}
        stroke={colours.line} strokeWidth={2} fill="none" />
      <circle cx={x} cy={y} r={radius} fill={colours.ink} opacity={0.06} />
      <circle cx={x} cy={y} r={radius} fill="none" stroke={colours.ink}
        strokeWidth={overshoot ? 4 : 2.5} strokeDasharray="7 7" />
      {length > 1 && (
        <g>
          <line x1={x} y1={y} x2={inside.x} y2={inside.y}
            stroke={colours.ink} strokeWidth={6} strokeLinecap="round" />
          {overshoot && (
            <line x1={inside.x} y1={inside.y} x2={tip.x} y2={tip.y}
              stroke={colours.back} strokeWidth={6} strokeLinecap="round" strokeDasharray="2 10" />
          )}
          <path d="M0 0L-22 -11L-22 11Z" fill={overshoot ? colours.back : colours.ink}
            transform={'translate(' + tip.x + ' ' + tip.y + ') rotate(' + -angle + ')'} />
        </g>
      )}
      <circle cx={x} cy={y} r={6} fill={colours.ink} />
    </g>
  );
}

import { memo } from 'react';
import { clamp, inOut, mix } from '../motion';
import { DrawnPath, type Palette } from './stage';

type Point = { x: number; y: number };
type Unit = Point & { layer: number; hidden: boolean };

export function networkLayout(layers: ReadonlyArray<{ x: number; count: number }>,
  centre: Point, pitch: number) {
  const units = layers.flatMap(({ x, count }, layer): Unit[] =>
    Array.from({ length: count }, (_, index) => ({
      x, y: centre.y + (index - (count - 1) / 2) * pitch,
      layer, hidden: layer > 0 && layer < layers.length - 1,
    })),
  );
  const edges = units.flatMap((from, a) => units.flatMap((to, b) =>
    to.layer === from.layer + 1 ? [{ a, b, from, to }] : [],
  ));
  return { units, edges, centre };
}

export type NetworkLayout = ReturnType<typeof networkLayout>;
type Focus = {
  pair: readonly [number, number];
  dim: number;
  scale: number;
  wobble: number;
  partnerOpacity: number;
  link: { drawn: number; opacity: number };
};
type NetworkProps = {
  layout: NetworkLayout;
  colours: Palette;
  activity?: readonly number[];
  focus?: Focus;
  weightReduction?: number;
  miniature?: boolean;
};

export const Network = memo(function Network({
  layout, colours, activity, focus, weightReduction = 0, miniature = false,
}: NetworkProps) {
  const [left, right] = focus?.pair ?? [];
  const dim = focus?.dim ?? 0;

  return (
    <g>
      {focus && (
        <DrawnPath d={'M' + layout.units[focus.pair[0]].x + ' ' + layout.units[focus.pair[0]].y
          + 'L' + layout.units[focus.pair[1]].x + ' ' + layout.units[focus.pair[1]].y}
          drawn={focus.link.drawn} opacity={focus.link.opacity} strokeWidth={7} stroke={colours.ink} />
      )}
      {layout.edges.map(({ a, b, from, to }) => {
        const active = Math.min(activity?.[a] ?? 1, activity?.[b] ?? 1);
        const weight = active * (from.hidden ? 1 - 0.5 * weightReduction : 1);
        const opacity = miniature ? mix(0.03, 0.3, active) : (0.06 + 0.22 * weight) * (1 - dim * 0.8);

        return <line key={a + ':' + b} x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke={colours.ink}
          strokeWidth={miniature ? 2.4 : 1.6 * (1 - 0.4 * weightReduction)} opacity={opacity} />;
      })}
      {layout.units.map(({ x, y, hidden }, index) => {
        const active = activity?.[index] ?? 1;
        const paired = index === left || index === right;
        const partner = focus && index === right ? focus : undefined;
        const dimmed = (paired ? 1 : 1 - dim * 0.78) * (partner?.partnerOpacity ?? 1);
        const radius = hidden ? 17 : 13;
        const size = miniature ? radius : radius * (0.35 + 0.65 * active) * (paired ? focus?.scale ?? 1 : 1);

        return (
          <g key={index}>
            {!miniature && active < 1 && (
              <circle cx={x} cy={y} r={15} fill="none" stroke={colours.mute}
                strokeWidth={2} strokeDasharray="4 5" opacity={(1 - active) * 0.9 * dimmed} />
            )}
            <circle cx={x + (partner?.wobble ?? 0)} cy={y} r={size}
              fill={hidden ? colours.ink : colours.mute}
              opacity={miniature ? mix(0.12, 1, active) : dimmed * mix(0.15, 1, active)} />
          </g>
        );
      })}
    </g>
  );
});

function signalPosition(units: Unit[], path: readonly number[], progress: number) {
  const steps = path.length - 1;
  const position = clamp(progress) * steps;
  const segment = Math.min(steps - 1, Math.floor(position));
  const a = units[path[segment]];
  const b = units[path[segment + 1]];
  return { x: mix(a.x, b.x, position - segment), y: mix(a.y, b.y, position - segment) };
}

export function Signals({ layout, paths, travel, colour }: {
  layout: NetworkLayout; paths: ReadonlyArray<readonly number[]>; travel: number; colour: string;
}) {
  return (
    <g>
      {paths.map((path, index) => {
        const progress = clamp(travel * 1.15 - index * 0.02);
        const position = inOut(progress);
        const tip = signalPosition(layout.units, path, position);
        const tail = signalPosition(layout.units, path, position - 0.08);
        const opacity = Math.sin(Math.PI * progress);

        return (
          <g key={index} opacity={opacity}>
            <line x1={tail.x} y1={tail.y} x2={tip.x} y2={tip.y} stroke={colour}
              strokeWidth={6} strokeLinecap="round" opacity={0.5} />
            <circle cx={tip.x} cy={tip.y} r={8} fill={colour} />
          </g>
        );
      })}
    </g>
  );
}

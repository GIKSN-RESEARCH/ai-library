import { mix } from '../motion';
import { Network, type NetworkLayout } from './Network';
import type { Palette } from './stage';

export function Ensemble({ layout, members, opacity, colours }: {
  layout: NetworkLayout;
  members: ReadonlyArray<{ x: number; y: number; spread: number; activity: readonly number[] }>;
  opacity: number;
  colours: Palette;
}) {
  if (opacity <= 0) return null;
  const { x: cx, y: cy } = layout.centre;

  return (
    <g opacity={opacity}>
      {members.map(({ x, y, spread, activity }, index) => (
        <g key={index} opacity={0.25 + 0.75 * spread}
          transform={'translate(' + mix(cx, x, spread) + ' ' + mix(cy, y, spread)
            + ') scale(.3) translate(' + -cx + ' ' + -cy + ')'}>
          <Network layout={layout} colours={colours} activity={activity} miniature />
        </g>
      ))}
    </g>
  );
}

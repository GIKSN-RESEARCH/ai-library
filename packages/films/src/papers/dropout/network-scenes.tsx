import { Ensemble } from '../../cards/Ensemble';
import { FormulaCard } from '../../cards/FormulaCard';
import { Network, Signals } from '../../cards/Network';
import { Badge, Label, Overlay, TYPE, type Palette } from '../../cards/stage';
import { back, fade, inOut, mix, out, progress } from '../../motion';
import { allUnits, layout, pulseStarts, type NetworkExamples } from './network-data';

type Shot = { time: number; colours: Palette };
const blend = (from: readonly number[], to: readonly number[], amount: number) =>
  from.map((value, index) => mix(value, to[index], amount));

function Illustrative({ colours }: { colours: Palette }) {
  return <Badge x={1425} y={132} text="Illustrative" colours={colours} />;
}

export function CoAdaptation({ time, colours }: Shot) {
  const opacity = progress(time, 0.2, 1.2);
  const dim = time < 9 ? progress(time, 1, 1.8) * (1 - progress(time, 8.6, 9.6, inOut)) : 0;
  const remove = progress(time, 6, 6.5, out) * (1 - progress(time, 8.8, 9.6, inOut));
  const pulse = time > 2.6 && time < 6 ? Math.sin((time - 2.6) * 7) * 0.08 : 0;
  const pair = [7, 12] as const;
  const activity = allUnits.map((value, index) => index === pair[0] ? 1 - remove : value);
  const focus = {
    pair, dim,
    scale: 1 + 0.35 * progress(time, 1.4, 2.2, back) * (1 - progress(time, 8.6, 9.6)) + pulse,
    wobble: Math.sin((time + 17) * 40) * progress(time, 6.4, 6.8) * (1 - progress(time, 7, 7.6)),
    partnerOpacity: 1 - 0.6 * progress(time, 6.4, 7.2) * (1 - progress(time, 8.8, 9.6)),
    link: {
      drawn: progress(time, 1.8, 2.6, inOut) * (1 - progress(time, 6, 6.4)),
      opacity: 1 - progress(time, 8.6, 9.2),
    },
  };

  return (
    <g opacity={opacity}>
      <Network layout={layout} colours={colours} activity={activity} focus={focus} />
      <Label x={800} y={196} size={TYPE.body} fontWeight={600}
        opacity={progress(time, 2.2, 2.8) * (1 - progress(time, 8.6, 9.2))}>Co-adapted pair</Label>
      <Illustrative colours={colours} />
    </g>
  );
}

function MaskLabels({ time, probability, caseNumber, colours }: Shot & {
  probability: number; caseNumber: number;
}) {
  return (
    <g opacity={fade(time, 0.6, 1.2, 13.6, 14.2)}>
      <Label x={640} y={196} size={TYPE.body}>Training case {caseNumber}</Label>
      <Label x={960} y={196} size={TYPE.label} fill={colours.mute} data>
        inputs 20% · hidden p = {probability.toFixed(1)}
      </Label>
    </g>
  );
}

export function Mask({ time, probability, examples, colours }: Shot & {
  probability: number; examples: NetworkExamples;
}) {
  const { cases } = examples;
  const interval = 1.4;
  const index = Math.min(cases.length - 1, Math.max(0, Math.floor((time - 1) / interval)));
  const from = cases[index - 1] ?? allUnits;
  const start = 1 + interval * index;
  const activity = blend(from, cases[index], progress(time, start, start + 0.4, out));

  return (
    <g>
      <Network layout={layout} colours={colours} activity={activity} />
      <MaskLabels time={time} probability={probability} caseNumber={index + 1} colours={colours} />
      <Illustrative colours={colours} />
    </g>
  );
}

export function Survivors({ time, examples, probability, colours }: Shot & {
  probability: number; examples: NetworkExamples;
}) {
  const wave = pulseStarts.reduce((latest, start, index) =>
    time >= start && time < start + 1.7 ? index : latest, -1);

  return (
    <g>
      <Network layout={layout} colours={colours} activity={examples.survivors} />
      <MaskLabels time={time + 14} probability={probability}
        caseNumber={examples.cases.length} colours={colours} />
      <Label x={560} y={196} size={TYPE.body} fontWeight={600}
        opacity={fade(time, 0.8, 1.4, 5.2, 5.6)}>Forward pass →</Label>
      <Label x={1040} y={196} size={TYPE.body} fontWeight={600} fill={colours.mute}
        opacity={fade(time, 5.6, 6.2, 9.4, 10)}>← Error flows back</Label>
      {wave >= 0 && (
        <Signals layout={layout} paths={examples.waves[wave]}
          travel={(time - pulseStarts[wave]) / 1.6} colour={wave >= 3 ? colours.back : colours.ink} />
      )}
      <Illustrative colours={colours} />
    </g>
  );
}

export function TestTime({ time, colours, survivors }: Shot & { survivors: readonly number[] }) {
  const reduction = progress(time, 2, 3.6, inOut);

  return (
    <g>
      <g opacity={progress(time, 0, 1)}>
        <Network layout={layout} colours={colours} weightReduction={reduction}
          activity={blend(survivors, allUnits, progress(time, 0.2, 1.4, out))} />
        <Illustrative colours={colours} />
      </g>
      <Overlay x={800} y={196} size={TYPE.body} opacity={fade(time, 1.8, 2.4, 8.4, 9)}
        style={{ display: 'flex', alignItems: 'center', gap: '.7em', fontWeight: 500 }}>
        Outgoing weights × 0.5
        <span style={{
          display: 'block', width: '5em', height: '.35em', borderRadius: 99,
          background: colours.line, overflow: 'hidden',
        }}>
          <span style={{
            display: 'block', width: (100 - 50 * reduction) + '%',
            height: '100%', background: colours.ink,
          }}></span>
        </span>
      </Overlay>
    </g>
  );
}

export function WhyItWorks({ time, colours, examples }: Shot & { examples: NetworkExamples }) {
  const shrink = progress(time, 0, 1.2, inOut) * (1 - progress(time, 5.5, 7.2, inOut));
  const scale = 1 - 0.56 * shrink;
  const reduction = 1 - progress(time, 7.2, 8.4);
  const networkOpacity = 1 - progress(time, 10.4, 11.2, inOut);
  const members = examples.crowd.map((activity, index) => ({
    x: 380 + index % 4 * 280,
    y: 300 + Math.floor(index / 4) * 300,
    activity,
    spread: progress(time, 1 + index * 0.08, 2.4 + index * 0.08)
      * (1 - progress(time, 5.5 + index * 0.05, 7 + index * 0.05, inOut)),
  }));
  const { x, y } = layout.centre;

  return (
    <g>
      {networkOpacity > 0 && (
        <g opacity={networkOpacity}>
          <g transform={'translate(' + x + ' ' + y + ') scale(' + scale + ') translate(' + -x + ' ' + -y + ')'}>
            <Network layout={layout} colours={colours} weightReduction={reduction} />
          </g>
          <Illustrative colours={colours} />
        </g>
      )}
      <Ensemble layout={layout} members={members} colours={colours}
        opacity={progress(time, 0.8, 1.6) * (1 - progress(time, 6.6, 7.4, inOut))} />
      <Label x={800} y={196} size={TYPE.body}
        opacity={fade(time, 2.6, 3.2, 6.2, 6.8)}>
        An extreme form of bagging: every model sees one case, and all share weights
      </Label>
      <Label x={800} y={196} size={TYPE.body} fontWeight={600}
        opacity={fade(time, 6.8, 7.2, 7.8, 8.2)}>
        ≈ the average of all 2<tspan baselineShift="super" fontSize="65%">N</tspan> thinned networks
      </Label>
      <FormulaCard tex="\begin{gathered}\text{One hidden layer + softmax: the mean network}\\=\text{geometric mean of all }2^{N}\text{ thinned networks}\end{gathered}"
        x={800} y={169} colours={colours} opacity={fade(time, 8.3, 8.8, 10.2, 10.8)} notation="ours" />
    </g>
  );
}

import equations from '../../../../../content/papers/dropout/equations.json';
import { CurveChart } from '../../cards/CurveChart';
import { FormulaCard } from '../../cards/FormulaCard';
import { ScheduleChart } from '../../cards/ScheduleChart';
import { VectorCap } from '../../cards/VectorCap';
import { Badge, Label, Overlay, plot, TYPE, type Palette } from '../../cards/stage';
import { fade, inOut, mix, progress } from '../../motion';

type Shot = { time: number; colours: Palette };

const errorX = (fraction: number) => 330 + fraction * 940;
const training = (fraction: number) => 240 + 360 * (1 - Math.exp(-3.2 * fraction));
const test = (fraction: number) => 240 + 300 * (1 - Math.exp(-4 * fraction))
  - 430 * Math.max(0, fraction - 0.4) ** 2;
const curves = [
  { path: plot(120, (f) => [errorX(f), training(f)]), label: 'Training error', y: training(1) + 34, start: 1, end: 3.6 },
  { path: plot(120, (f) => [errorX(f), test(f)]), label: 'Test error', y: test(1) - 36, start: 1.5, end: 4.4 },
];
const testEdge = plot(60, (f) => [errorX(0.4 + 0.6 * f), test(0.4 + 0.6 * f)]);
const trainingEdge = plot(60, (f) => [errorX(1 - 0.6 * f), training(1 - 0.6 * f)]).replace(/^M/, 'L');

export function Problem({ time, colours }: Shot) {
  return (
    <CurveChart
      time={time} opacity={fade(time, 0, 0.4, 9.2, 10)} colours={colours}
      axes="M330 200V660H1270" curves={curves} gap={testEdge + trainingEdge + 'Z'}
      axisTitle="Training time →" annotation={{
        x: errorX(0.78), y: (training(0.78) + test(0.78)) / 2, text: 'Memorising, not learning',
      }}
    />
  );
}

const radius = 170;
const vectors = [
  { t: 1.6, length: 0, angle: 30 },
  { t: 2.4, length: 115, angle: 30 }, { t: 3.6, length: 115, angle: 30 },
  { t: 4.4, length: 235, angle: 30 }, { t: 5, length: 235, angle: 30 },
  { t: 5.8, length: radius, angle: 30 }, { t: 7, length: radius, angle: 30 },
  { t: 7.8, length: 250, angle: 64 }, { t: 8.4, length: 250, angle: 64 },
  { t: 9.2, length: radius, angle: 64 },
];

function vectorAt(time: number) {
  const index = vectors.findIndex(({ t }) => t > time);
  const from = vectors[index < 0 ? vectors.length - 1 : Math.max(0, index - 1)];
  if (index <= 0) return from;
  const to = vectors[index];
  const phase = progress(time, from.t, to.t, inOut);
  return { length: mix(from.length, to.length, phase), angle: mix(from.angle, to.angle, phase) };
}

export function WeightCap({ time, colours }: Shot) {
  const opacity = fade(time, 0.4, 1.2, 13.3, 14);
  const { length, angle } = vectorAt(time);
  const heading = progress(time, 0.8, 1.6);

  return (
    <g opacity={opacity}>
      <VectorCap x={470} y={420} radius={radius} length={length} angle={angle} colours={colours} />
      <Badge x={1425} y={132} text="Illustrative" colours={colours} />
      <FormulaCard tex="\lVert \mathbf w \rVert^{2} \le l" x={470} y={216} colours={colours}
        opacity={progress(time, 1.2, 1.8)} />
      <Label x={470} y={630} fill={colours.mute} opacity={progress(time, 5.8, 6.4)}>
        l = 15 on MNIST, chosen by cross-validation
      </Label>
      <Overlay x={1130} y={330 + (1 - heading) * 16} size={42} opacity={heading}
        style={{ fontWeight: 600, letterSpacing: '-.02em', lineHeight: 1.1, width: 544, textAlign: 'left' }}>
        No weight penalty.<br />A cap on each unit instead.
      </Overlay>
      <FormulaCard tex="\text{if } \lVert \mathbf w \rVert^{2} > l:\quad \mathbf w \leftarrow \mathbf w\,\frac{\sqrt l}{\lVert\mathbf w\rVert}"
        x={1130} y={470} colours={colours} opacity={progress(time, 4.2, 4.9)} />
      <Label x={1130} y={560} fill={colours.mute} opacity={progress(time, 9.4, 10)}>
        Lets training start with a very large learning rate
      </Label>
    </g>
  );
}

const epochs = 3000;
const ramp = 500;
const chart = { y: 210, width: 500, height: 250, endLabel: '3,000 epochs' };
const ratePath = plot(150, (f) => [230 + f * chart.width, 460 - 0.998 ** (epochs * f) * chart.height]);
const momentumPath = plot(150, (f) => {
  const value = 0.5 + 0.49 * Math.min(epochs * f, ramp) / ramp;
  return [870 + f * chart.width, 460 - (value - 0.4) / 0.6 * chart.height];
});
const rateEquation = equations.items.find(({ heading }) => heading === 'Learning rate schedule')!.tex;
const updateEquation = equations.items.find(({ heading }) => heading === 'Update rule')!.tex.split('\\qquad')[0];

export function TrainingRecipe({ time, colours }: Shot) {
  const opacity = fade(time, 0.3, 1, 11.3, 12);
  const labels = progress(time, 0.8, 1.4);

  return (
    <g opacity={opacity}>
      <ScheduleChart {...chart} x={230} label="Learning rate" path={ratePath}
        drawn={progress(time, 1, 3.6, inOut)} labelOpacity={labels} colours={colours} />
      <ScheduleChart {...chart} x={870} label="Momentum" path={momentumPath}
        marker={{ fraction: ramp / epochs, label: String(ramp) }}
        drawn={progress(time, 5, 7.4, inOut)} labelOpacity={labels} colours={colours} />
      <FormulaCard tex={rateEquation} x={480} y={160} colours={colours}
        opacity={progress(time, 0.6, 1.3)} />
      <Label x={1120} y={160} opacity={progress(time, 4.8, 5.4)}>
        Momentum: 0.5 rising to 0.99 over the first 500 epochs
      </Label>
      <FormulaCard tex={updateEquation} x={800} y={540} colours={colours}
        opacity={progress(time, 7.8, 8.5)} />
      <Overlay x={800} y={604} size={TYPE.label} opacity={progress(time, 9, 9.6)}
        style={{ color: colours.mute, lineHeight: 1.4 }}>
        Appendix A.1 prints the momentum formula with p<sub>i</sub> and p<sub>f</sub> swapped.<br />
        We follow its text: 0.5 rising to 0.99.
      </Overlay>
    </g>
  );
}

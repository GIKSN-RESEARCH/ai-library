import results from '../../../../../content/papers/dropout/results.json';
import { ResultBars, type ResultRow } from '../../cards/ResultBars';
import { Label, Overlay, TYPE, type Palette } from '../../cards/stage';
import { fade, progress } from '../../motion';

type Shot = { time: number; colours: Palette };

function values(dataset: string, row = 0) {
  return results.rows.filter((entry) => entry.dataset === dataset)[row].value
    .split(/ vs | \/ /).map((display) => ({
      value: Number.parseFloat(display.replace('about ', '')),
      display: display.replace(/%| errors/g, ''),
    }));
}

const [earlier] = values('MNIST');
const [weightCap] = values('MNIST', 1);
const [pixels] = values('MNIST', 2);
const [dbn, dbnDropout] = values('MNIST', 3);
const [dbm, dbmDropout] = values('MNIST', 4);
const mnistRows: ResultRow[] = [
  { ...earlier, label: 'Best earlier backprop result*', y: 210, height: 30, reveal: 1, highlight: false },
  { ...weightCap, label: '50% dropout + weight cap', y: 256, height: 30, reveal: 3, highlight: true },
  { ...pixels, label: '+ 20% of pixels dropped', y: 302, height: 30, reveal: 4, highlight: true },
  { ...dbn, label: 'DBN, standard fine-tuning', y: 402, height: 24, reveal: 7, highlight: false },
  { ...dbnDropout, label: 'DBN, dropout fine-tuning', y: 438, height: 24, reveal: 7.6, highlight: true },
  { ...dbm, label: 'DBM, standard fine-tuning', y: 488, height: 24, reveal: 8.4, highlight: false },
  { ...dbmDropout, display: dbmDropout.display + ', a record',
    label: 'DBM, dropout fine-tuning', y: 524, height: 24, reveal: 9, highlight: true },
];

export function MnistResults({ time, colours }: Shot) {
  const opacity = fade(time, 0.2, 0.8, 11.3, 12);

  return (
    <g>
      <Label x={800} y={150} fontWeight={600} size={30} opacity={opacity}>
        MNIST test errors, out of 10,000 images
      </Label>
      <ResultBars x={640} width={700} max={earlier.value} rows={mnistRows}
        time={time} opacity={opacity} colours={colours} />
      <Label x={626} y={362} textAnchor="end" fill={colours.mute}
        opacity={opacity * progress(time, 5.6, 6.2)}>Pretrained networks, then fine-tuned</Label>
      <Overlay x={800} y={586} size={TYPE.label} opacity={opacity * progress(time, 1, 1.6)}
        style={{ color: colours.mute, lineHeight: 1.4 }}>
        * Without pretraining, weight sharing or enhanced training data.<br />
        Redrawn from Fig. 1 and Appendix A.
      </Overlay>
    </g>
  );
}

const panels = [
  { dataset: 'TIMIT', title: 'TIMIT speech, frame error %', x: 270, y: 196, reveal: 0.6,
    labels: ['No dropout', 'Dropout'] },
  { dataset: 'CIFAR-10', title: 'CIFAR-10 images, error %', x: 830, y: 196, reveal: 2.8,
    labels: ['Earlier best', 'No dropout', 'Dropout'] },
  { dataset: 'ImageNet', title: 'ImageNet, error %', x: 270, y: 430, reveal: 4.2,
    labels: ['2010 winner', 'Earlier best', 'No dropout', 'Dropout'] },
  { dataset: 'Reuters', title: 'Reuters news, error %', x: 830, y: 430, reveal: 7,
    labels: ['No dropout', 'Dropout'] },
].map((panel) => {
  const rows = values(panel.dataset).map((entry, index): ResultRow => ({
    ...entry, label: panel.labels[index], highlight: panel.labels[index] === 'Dropout',
    y: panel.y + 44 + index * 36, height: 24, reveal: panel.reveal + 0.2 + index * 0.15,
  }));
  return { ...panel, rows, max: Math.max(...rows.map(({ value }) => value)) };
});

export function Benchmarks({ time, colours }: Shot) {
  const opacity = fade(time, 0.2, 0.8, 10.4, 11);
  const headline = progress(time, 11, 11.6);

  return (
    <g>
      {opacity > 0 && (
        <g>
          {panels.map(({ title, x, y, reveal, rows, max }) => (
            <g key={title}>
              <Label x={x - 10} y={y} textAnchor="start" size={TYPE.body} fontWeight={600}
                opacity={opacity * progress(time, reveal, reveal + 0.5)}>{title}</Label>
              <ResultBars x={x + 150} width={300} max={max} rows={rows}
                time={time} opacity={opacity} duration={0.8} colours={colours} />
            </g>
          ))}
          <Overlay x={800} y={633} size={TYPE.label} opacity={opacity * progress(time, 1, 1.6)}
            style={{ color: colours.mute, lineHeight: 1.4 }}>
            Lower is better. The paper calls the TIMIT figure a recognition rate.<br />
            It falls with dropout, so we read it as an error rate. Redrawn from Appendices B to E.
          </Overlay>
        </g>
      )}
      <Label x={800} y={420 + (1 - headline) * 14} size={44} letterSpacing="-.02em" fontWeight={600}
        opacity={fade(time, 11, 11.6, 12.4, 13)}>New records for speech and object recognition</Label>
    </g>
  );
}

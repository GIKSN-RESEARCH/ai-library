import { networkLayout } from '../../cards/Network';

export const layout = networkLayout([
  { x: 560, count: 4 }, { x: 720, count: 6 }, { x: 880, count: 6 }, { x: 1040, count: 3 },
], { x: 800, y: 430 }, 78);

const layers = [0, 1, 2, 3].map((layer) =>
  layout.units.flatMap((unit, index) => unit.layer === layer ? [index] : []),
);
const inputProbability = 0.2;
export const allUnits = layout.units.map(() => 1);
export const pulseStarts = [0.8, 2.2, 3.6, 5.6, 7.2];

export function buildNetworkExamples(probability: number) {
  let seed = 11;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const makeMask = () => {
    const active = [...allUnits];
    for (const layer of [0, 1, 2]) {
      const units = layers[layer];
      const drop = layer === 0 ? inputProbability : probability;
      units.forEach((index) => { active[index] = random() < drop ? 0 : 1; });
      // Keep an illustrative route through each layer, as in the prototype.
      if (units.every((index) => active[index] === 0)) {
        const survivor = layer === 0 ? 0 : Math.floor(random() * units.length);
        active[units[survivor]] = 1;
      }
    }
    return active;
  };
  const cases = Array.from({ length: 10 }, makeMask);
  const crowd = Array.from({ length: 8 }, makeMask);
  const survivors = cases[cases.length - 1];
  const activeLayers = layers.map((layer) => layer.filter((index) => survivors[index]));
  const waves = pulseStarts.map((_, wave) => Array.from({ length: 8 }, () => {
    const path = activeLayers.map((layer) => layer[Math.floor(random() * layer.length)]);
    return wave >= 3 ? path.reverse() : path;
  }));
  return { cases, crowd, survivors, waves };
}

export type NetworkExamples = ReturnType<typeof buildNetworkExamples>;

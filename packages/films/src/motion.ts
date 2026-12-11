export const clamp = (value: number) => Math.min(1, Math.max(0, value));
export const mix = (from: number, to: number, progress: number) => from + (to - from) * progress;

const expo = (x: number) => x === 1 ? 1 : 1 - 2 ** (-10 * x);
export const out = (x: number) => 1 - (1 - x) ** 3;
export const inOut = (x: number) => x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
export const back = (x: number) => 1 + 2.5 * (x - 1) ** 3 + 1.5 * (x - 1) ** 2;

export const progress = (time: number, start: number, end: number, ease = expo) =>
  ease(clamp((time - start) / (end - start)));

export const fade = (time: number, start: number, entered: number, exit: number, end: number) =>
  Math.min(progress(time, start, entered), 1 - progress(time, exit, end, inOut));

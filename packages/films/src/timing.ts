export interface FilmChapter {
  start: number;
  title: string;
}

export interface FilmCue {
  t: number;
  text: string;
}

export function parseDuration(duration: string) {
  const [minutes, seconds] = duration.split(':').map(Number);
  return minutes * 60 + seconds;
}

export function indexAt<T>(items: readonly T[], time: number, start: (item: T) => number) {
  for (let index = items.length - 1; index >= 0; index--) {
    if (start(items[index]) <= time) return index;
  }
  return -1;
}

export const chapterStart = (chapter: FilmChapter) => chapter.start;
export const cueStart = (cue: FilmCue) => cue.t;

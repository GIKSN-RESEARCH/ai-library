export { parseDuration } from '@ai-library/films/timing';

export function formatTimestamp(seconds: number) {
  const total = Math.floor(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

import { chapterStart, indexAt, type FilmChapter } from '@ai-library/films/timing';
import { formatTimestamp } from '../paper-time';

interface SeekActions {
  time: () => number;
  seek: (seconds: number) => void;
  pause: () => void;
  resume: () => void;
  isPlaying: () => boolean;
  reveal: () => void;
}

export function connectSeekBar(
  track: HTMLElement,
  duration: number,
  chapters: FilmChapter[],
  actions: SeekActions,
  signal: AbortSignal,
) {
  const tooltip = track.querySelector<HTMLElement>('[data-film-seek-tip]');
  const segments = Array.from(track.querySelectorAll<HTMLElement>('.seek-segment'), (element, index) => {
    const start = chapters[index]?.start ?? 0;
    return { element, start, length: (chapters[index + 1]?.start ?? duration) - start, fill: -1 };
  });
  let drag: { id: number; bounds: DOMRect; resume: boolean } | undefined;
  let pendingTime = 0;
  let animation = 0;
  let lastPosition = -1;
  let lastValue = '';

  function pointerTime(clientX: number, bounds: DOMRect) {
    const fraction = Math.min(1, Math.max(0, (clientX - bounds.left) / Math.max(1, bounds.width)));
    const time = duration * fraction;
    const chapter = chapters[indexAt(chapters, time, chapterStart)]?.title;
    track.style.setProperty('--seek-hover', `${fraction * 100}%`);
    if (tooltip) tooltip.textContent = chapter ? `${formatTimestamp(time)} · ${chapter}` : formatTimestamp(time);
    return time;
  }

  function queueSeek(time: number) {
    pendingTime = time;
    if (animation) return;
    animation = requestAnimationFrame(() => {
      animation = 0;
      actions.seek(pendingTime);
    });
  }

  function finish(event: PointerEvent, commit: boolean) {
    if (!drag || event.pointerId !== drag.id) return;
    const { bounds, resume } = drag;
    drag = undefined;
    track.removeAttribute('data-dragging');
    cancelAnimationFrame(animation);
    animation = 0;
    if (commit) actions.seek(pointerTime(event.clientX, bounds));
    if (resume) actions.resume();
    actions.reveal();
  }

  track.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || drag) return;
    event.preventDefault();
    drag = { id: event.pointerId, bounds: track.getBoundingClientRect(), resume: actions.isPlaying() };
    track.setPointerCapture(event.pointerId);
    track.focus({ preventScroll: true });
    track.setAttribute('data-dragging', '');
    if (drag.resume) actions.pause();
    actions.reveal();
    queueSeek(pointerTime(event.clientX, drag.bounds));
  }, { signal });

  track.addEventListener('pointermove', (event) => {
    if (drag && drag.id !== event.pointerId) return;
    const time = pointerTime(event.clientX, drag?.bounds ?? track.getBoundingClientRect());
    if (drag) queueSeek(time);
  }, { signal });
  track.addEventListener('pointerup', (event) => finish(event, true), { signal });
  track.addEventListener('pointercancel', (event) => finish(event, false), { signal });
  track.addEventListener('lostpointercapture', (event) => finish(event, false), { signal });
  track.addEventListener('keydown', (event) => {
    let time: number;
    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        time = actions.time() - 5;
        break;
      case 'ArrowRight':
      case 'ArrowUp':
        time = actions.time() + 5;
        break;
      case 'Home':
        time = 0;
        break;
      case 'End':
        time = duration;
        break;
      default:
        return;
    }
    event.preventDefault();
    actions.seek(time);
    actions.reveal();
  }, { signal });

  track.removeAttribute('aria-disabled');
  track.tabIndex = 0;
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(animation);
    track.setAttribute('aria-disabled', 'true');
    track.removeAttribute('data-dragging');
    track.tabIndex = -1;
  }, { once: true });

  return function updateSeekBar(time: number, chapter: string | undefined) {
    const position = Math.min(100, (time / duration) * 100);
    if (position !== lastPosition) {
      lastPosition = position;
      track.style.setProperty('--seek-position', `${position}%`);
      for (const segment of segments) {
        const fill = Math.min(100, Math.max(0, (time - segment.start) / segment.length * 100));
        if (fill === segment.fill) continue;
        segment.fill = fill;
        segment.element.style.setProperty('--segment-progress', `${fill}%`);
      }
    }
    const value = chapter ? `${formatTimestamp(time)}, ${chapter}` : formatTimestamp(time);
    if (value !== lastValue) {
      lastValue = value;
      track.setAttribute('aria-valuenow', String(Math.floor(time)));
      track.setAttribute('aria-valuetext', value);
    }
  };
}

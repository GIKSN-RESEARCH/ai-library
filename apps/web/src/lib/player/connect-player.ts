import type { PlayerRef } from '@remotion/player';
import { CANVAS } from '@ai-library/design/film';
import type { FilmInput } from '@ai-library/films/registry';
import { chapterStart, cueStart, indexAt } from '@ai-library/films/timing';
import { formatTimestamp } from '../paper-time';
import { playbackRates, savePreferences, type PlaybackRate, type PlayerPreferences } from './preferences';
import { connectSeekBar } from './seek-bar';
import { connectViewport } from './viewport';

interface Options {
  screen: HTMLElement;
  player: PlayerRef;
  film: FilmInput;
  duration: number;
  canonical: string;
  poster?: string;
  embed: boolean;
  preferences: PlayerPreferences;
  setSpeed: (speed: PlaybackRate) => void;
  setNarration: (narration: boolean) => void;
  setParam: (id: string, value: number) => void;
  onError: () => void;
}

function required<T extends Element>(root: ParentNode, selector: string) {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`Missing player control ${selector}`);
  return element;
}

export function connectPlayer({
  screen, player, film, duration, canonical, poster, embed, preferences,
  setSpeed, setNarration, setParam, onError,
}: Options) {
  const page = screen.closest<HTMLElement>('[data-film-page]');
  if (!page) throw new Error('Missing paper page');

  const control = (name: string) => required<HTMLButtonElement>(screen, `[data-film-control="${name}"]`);
  const playButton = control('play');
  const nextButton = control('next');
  const muteButton = control('mute');
  const captionsButton = control('captions');
  const settingsButton = control('settings');
  const menu = required<HTMLElement>(screen, '[data-film-menu]');
  const speedLabel = required<HTMLElement>(menu, '[data-film-speed-label]');
  const speedButtons = [...menu.querySelectorAll<HTMLButtonElement>('[data-film-speed]')];
  const loop = required<HTMLInputElement>(menu, '[data-film-loop]');
  const narration = menu.querySelector<HTMLInputElement>('[data-film-narration]');
  const clock = required<HTMLElement>(screen, '[data-film-clock]');
  const name = required<HTMLElement>(screen, '[data-film-chapter-name]');
  const volume = required<HTMLInputElement>(screen, '[data-film-volume]');
  const captionElements = [...page.querySelectorAll<HTMLElement>('[data-film-caption]')];
  const chapters = [...page.querySelectorAll<HTMLButtonElement>('[data-film-rail-chapter]')];
  const copy = page.querySelector<HTMLButtonElement>('[data-film-copy]');
  const report = page.querySelector<HTMLAnchorElement>('[data-film-report]');
  const reportUrl = report ? new URL(report.href) : undefined;
  const surface = required<HTMLElement>(screen, '[data-film-surface]');
  const track = required<HTMLElement>(screen, '[data-film-seek]');
  const buttons = [...screen.querySelectorAll<HTMLButtonElement>('button')];
  const fields = [...screen.querySelectorAll<HTMLInputElement>('input')];
  const outside = [...page.querySelectorAll<HTMLButtonElement | HTMLInputElement>('[data-film-copy], [data-film-jump], [data-film-param]')];

  const { fps } = CANVAS;
  const endFrame = Math.round(duration * fps) - 1;
  const abort = new AbortController();
  const { signal } = abort;
  const settings = { ...preferences };
  const media = !embed && 'mediaSession' in navigator ? navigator.mediaSession : undefined;
  let currentFrame = player.getCurrentFrame();
  let currentChapter = -1;
  let currentClock = '';
  let currentCaption = '';
  let loopChapter = indexAt(film.chapters, currentFrame / fps, chapterStart);
  let idleTimer = 0;
  let copyTimer = 0;

  const viewport = connectViewport(page, screen, control('theatre'), control('fullscreen'), control('close'), signal);
  const remember = () => { if (!embed) savePreferences(settings); };
  const now = () => currentFrame === endFrame ? duration : currentFrame / fps;

  function reveal() {
    screen.removeAttribute('data-film-idle');
    clearTimeout(idleTimer);
    if (player.isPlaying() && menu.hidden) {
      idleTimer = window.setTimeout(() => screen.setAttribute('data-film-idle', ''), 2500);
    }
  }

  function play() {
    if (currentFrame >= endFrame) seek(0);
    player.play();
    reveal();
  }

  function togglePlayback() {
    if (player.isPlaying()) player.pause();
    else play();
    reveal();
  }

  const updateSeek = connectSeekBar(track, duration, film.chapters, {
    seek, time: now, reveal, isPlaying: player.isPlaying,
    pause: player.pause,
    resume: () => { if (currentFrame < endFrame) player.play(); },
  }, signal);

  function renderFrame(frame: number) {
    currentFrame = frame;
    screen.toggleAttribute('data-film-at-start', frame === 0);
    const time = now();
    const index = indexAt(film.chapters, frame / fps, chapterStart);
    const chapter = film.chapters[index];
    const next = film.chapters[index + 1];
    updateSeek(time, chapter?.title);

    if (index !== currentChapter) {
      currentChapter = index;
      name.textContent = chapter ? `· ${chapter.title}` : '';
      nextButton.disabled = !next;
      for (const [position, button] of chapters.entries()) {
        if (position === index) button.setAttribute('aria-current', 'true');
        else button.removeAttribute('aria-current');
      }
    }
    if (chapter) {
      const share = (time - chapter.start) / ((next?.start ?? duration) - chapter.start);
      chapters[index]?.style.setProperty('--chapter-progress', String(Math.min(1, Math.max(0, share))));
    }

    const stamp = formatTimestamp(time);
    if (stamp !== currentClock) {
      currentClock = stamp;
      clock.textContent = stamp;
      media?.setPositionState?.({ duration, playbackRate: settings.speed, position: time });
      if (report && reportUrl) {
        reportUrl.searchParams.set('time', stamp);
        report.href = reportUrl.href;
      }
    }
    const cue = settings.captions ? film.transcript[indexAt(film.transcript, frame / fps, cueStart)]?.text ?? '' : '';
    if (cue !== currentCaption) {
      currentCaption = cue;
      for (const element of captionElements) element.textContent = cue;
    }
  }

  function renderPlayback() {
    const playing = player.isPlaying();
    const ended = !playing && currentFrame >= endFrame;
    screen.toggleAttribute('data-film-playing', playing);
    screen.toggleAttribute('data-film-ended', ended);
    playButton.setAttribute('aria-label', playing ? 'Pause (k)' : ended ? 'Replay (k)' : 'Play (k)');
    if (media) media.playbackState = playing ? 'playing' : 'paused';
  }

  function seek(seconds: number) {
    if (!Number.isFinite(seconds)) return;
    const frame = Math.min(endFrame, Math.max(0, Math.round(seconds * fps)));
    loopChapter = indexAt(film.chapters, frame / fps, chapterStart);
    player.seekTo(frame);
    renderFrame(frame);
    renderPlayback();
  }

  function jumpChapter(direction: number) {
    const chapter = film.chapters[currentChapter + direction];
    if (!chapter) return;
    seek(chapter.start);
    if (!player.isPlaying()) player.play();
    reveal();
  }

  function renderVolume() {
    const muted = player.isMuted() || player.getVolume() === 0;
    volume.value = String(muted ? 0 : player.getVolume());
    muteButton.setAttribute('aria-pressed', String(muted));
    muteButton.setAttribute('aria-label', muted ? 'Unmute voice (m)' : 'Mute voice (m)');
  }

  function toggleMute() {
    if (player.isMuted() || player.getVolume() === 0) {
      if (player.getVolume() === 0) player.setVolume(1);
      player.unmute();
    } else {
      player.mute();
    }
    renderVolume();
    reveal();
  }

  function toggleCaptions() {
    settings.captions = !settings.captions;
    captionsButton.setAttribute('aria-pressed', String(settings.captions));
    renderFrame(currentFrame);
    remember();
    reveal();
  }

  function showSpeed() {
    speedLabel.textContent = `${settings.speed}×`;
    for (const button of speedButtons) {
      button.setAttribute('aria-pressed', String(Number(button.dataset.filmSpeed) === settings.speed));
    }
  }

  function setMenu(open: boolean) {
    menu.hidden = !open;
    settingsButton.setAttribute('aria-expanded', String(open));
    const focus = open ? menu.querySelector<HTMLButtonElement>('[aria-pressed="true"]') : settingsButton;
    focus?.focus({ preventScroll: true });
    reveal();
  }

  async function copyMoment() {
    if (!copy) return;
    const url = new URL(canonical);
    url.searchParams.set('t', String(Math.floor(now())));
    clearTimeout(copyTimer);
    let success = false;
    try {
      await navigator.clipboard.writeText(url.href);
      success = true;
    } catch { /* The browser declined clipboard access. */ }
    if (signal.aborted) return;
    copy.textContent = success ? 'Link copied' : 'Could not copy link';
    copyTimer = window.setTimeout(() => { copy.textContent = 'Copy link to this moment'; }, 2000);
  }

  const readFrame = ({ detail }: { detail: { frame: number } }) => {
    const boundary = film.chapters[loopChapter + 1]?.start;
    if (loop.checked && player.isPlaying() && boundary !== undefined && detail.frame >= Math.round(boundary * fps)) {
      seek(film.chapters[loopChapter].start);
      return;
    }
    renderFrame(detail.frame);
  };
  const readSeek = ({ detail }: { detail: { frame: number } }) => renderFrame(detail.frame);
  const playbackChanged = () => {
    renderPlayback();
    reveal();
  };
  const ended = () => {
    if (loop.checked && film.chapters[loopChapter]) {
      seek(film.chapters[loopChapter].start);
      player.play();
    }
    playbackChanged();
  };
  const volumeChanged = () => {
    settings.volume = player.getVolume();
    settings.muted = player.isMuted();
    renderVolume();
    remember();
  };

  function keyboard(event: KeyboardEvent) {
    if (embed || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest('textarea, select, [contenteditable]:not([contenteditable="false"]), input:not([type="range"], [type="checkbox"])')) return;
    const key = event.key.toLowerCase();
    if (event.repeat && !['j', 'l'].includes(key)) return;
    if (key === ' ' && target?.closest('button, input, a[href]')) return;

    switch (key) {
      case ' ': case 'k': togglePlayback(); break;
      case 'j': seek(now() - 10); break;
      case 'l': seek(now() + 10); break;
      case 'n': jumpChapter(1); break;
      case 'p': jumpChapter(-1); break;
      case 'c': toggleCaptions(); break;
      case 'm': toggleMute(); break;
      case 't': viewport.toggleTheatre(); break;
      case 'f': void viewport.toggleFullscreen(); break;
      case 'escape':
        if (!menu.hidden) setMenu(false);
        else if (!viewport.handleEscape()) return;
        break;
      default:
        if (!/^\d$/.test(key)) return;
        seek(duration * Number(key) / 10);
    }
    event.preventDefault();
    reveal();
  }

  for (const element of [...buttons, ...fields, ...outside]) element.disabled = false;
  screen.setAttribute('data-film-ready', '');
  captionsButton.setAttribute('aria-pressed', String(settings.captions));
  if (narration) narration.checked = settings.narration;
  showSpeed();

  playButton.addEventListener('click', togglePlayback, { signal });
  nextButton.addEventListener('click', () => jumpChapter(1), { signal });
  muteButton.addEventListener('click', toggleMute, { signal });
  captionsButton.addEventListener('click', toggleCaptions, { signal });
  volume.addEventListener('input', () => {
    player.setVolume(volume.valueAsNumber);
    if (volume.valueAsNumber > 0) player.unmute();
  }, { signal });
  settingsButton.addEventListener('click', () => setMenu(Boolean(menu.hidden)), { signal });
  for (const button of speedButtons) {
    button.addEventListener('click', () => {
      const speed = playbackRates.find((rate) => rate === Number(button.dataset.filmSpeed));
      if (!speed) return;
      settings.speed = speed;
      setSpeed(speed);
      showSpeed();
      media?.setPositionState?.({ duration, playbackRate: settings.speed, position: now() });
      remember();
      setMenu(false);
    }, { signal });
  }
  narration?.addEventListener('change', () => {
    settings.narration = narration.checked;
    setNarration(settings.narration);
    remember();
    setMenu(false);
  }, { signal });
  loop.addEventListener('change', () => {
    loopChapter = currentChapter;
    setMenu(false);
  }, { signal });
  document.addEventListener('pointerdown', (event) => {
    if (!menu.hidden && event.target instanceof Node && !menu.contains(event.target) && !settingsButton.contains(event.target)) setMenu(false);
  }, { signal });
  document.addEventListener('keydown', keyboard, { signal });
  screen.addEventListener('pointermove', reveal, { signal, passive: true });
  screen.addEventListener('focusin', reveal, { signal });
  surface.addEventListener('click', () => {
    if (!embed) togglePlayback();
  }, { signal });
  surface.addEventListener('dblclick', (event) => {
    if (embed) return;
    event.preventDefault();
    void viewport.toggleFullscreen();
  }, { signal });
  copy?.addEventListener('click', () => void copyMoment(), { signal });
  page.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest<HTMLButtonElement>('button[data-film-jump]');
    if (button && !button.disabled) {
      seek(Number(button.dataset.filmJump));
      if (!player.isPlaying()) player.play();
      reveal();
    }
  }, { signal });
  page.addEventListener('input', (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || !input.dataset.filmParam || Number.isNaN(input.valueAsNumber)) return;
    setParam(input.dataset.filmParam, input.valueAsNumber);
    const output = input.parentElement?.querySelector('output');
    if (output) output.value = input.value;
  }, { signal });

  const mediaActions: Partial<Record<MediaSessionAction, MediaSessionActionHandler>> = {
    play, pause: player.pause, seekbackward: ({ seekOffset = 10 }) => seek(now() - seekOffset),
    seekforward: ({ seekOffset = 10 }) => seek(now() + seekOffset),
    seekto: ({ seekTime }) => { if (seekTime !== undefined) seek(seekTime); },
    previoustrack: () => jumpChapter(-1), nexttrack: () => jumpChapter(1),
  };
  if (media && typeof MediaMetadata === 'function') {
    media.metadata = new MediaMetadata({
      title: film.shortTitle,
      artist: 'AI Library',
      artwork: poster ? [{ src: new URL(poster, location.href).href }] : [],
    });
    for (const [action, handler] of Object.entries(mediaActions)) {
      try { media.setActionHandler(action as MediaSessionAction, handler); } catch { /* Optional browser action. */ }
    }
  }

  player.setVolume(settings.volume);
  if (settings.muted) player.mute();
  else player.unmute();
  player.addEventListener('frameupdate', readFrame);
  player.addEventListener('seeked', readSeek);
  player.addEventListener('play', playbackChanged);
  player.addEventListener('pause', playbackChanged);
  player.addEventListener('ended', ended);
  player.addEventListener('volumechange', volumeChanged);
  player.addEventListener('mutechange', volumeChanged);
  player.addEventListener('error', onError);
  for (const element of captionElements) element.textContent = '';
  renderFrame(player.getCurrentFrame());
  renderPlayback();
  renderVolume();
  reveal();

  return () => {
    abort.abort();
    clearTimeout(idleTimer);
    clearTimeout(copyTimer);
    player.removeEventListener('frameupdate', readFrame);
    player.removeEventListener('seeked', readSeek);
    player.removeEventListener('play', playbackChanged);
    player.removeEventListener('pause', playbackChanged);
    player.removeEventListener('ended', ended);
    player.removeEventListener('volumechange', volumeChanged);
    player.removeEventListener('mutechange', volumeChanged);
    player.removeEventListener('error', onError);
    if (media) {
      media.playbackState = 'none';
      media.metadata = null;
      media.setPositionState?.();
      for (const action of Object.keys(mediaActions)) {
        try { media.setActionHandler(action as MediaSessionAction, null); } catch { /* Optional browser action. */ }
      }
    }
    for (const element of [...buttons, ...fields, ...outside]) element.disabled = true;
    menu.hidden = true;
    for (const attribute of ['data-film-ready', 'data-film-idle', 'data-film-playing', 'data-film-ended', 'data-film-at-start']) {
      screen.removeAttribute(attribute);
    }
  };
}

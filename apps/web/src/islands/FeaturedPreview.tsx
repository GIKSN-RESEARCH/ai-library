import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { Player, type PlayerRef } from '@remotion/player';
import { CANVAS, type FilmTheme } from '@ai-library/design/film';
import { loadFilm, type FilmInput } from '@ai-library/films/registry';
import { cueStart, indexAt } from '@ai-library/films/timing';

export interface FeaturedPreviewProps {
  slug: string;
  duration: number;
  film: Omit<FilmInput, 'theme' | 'captions' | 'narration' | 'narrationSrc'>;
}

function PreviewFailure({ fail }: { fail: () => void }) {
  useEffect(fail, [fail]);
  return null;
}

function FeaturedPreview({ composition, duration, film, toggle }: {
  composition: ComponentType<FilmInput>;
  duration: number;
  film: FeaturedPreviewProps['film'];
  toggle: HTMLButtonElement;
}) {
  const player = useRef<PlayerRef>(null);
  const caption = useRef<HTMLParagraphElement>(null);
  const [failed, setFailed] = useState(false);
  const [colour] = useState(() => window.matchMedia('(prefers-color-scheme: dark)'));
  const [theme, setTheme] = useState<FilmTheme>(colour.matches ? 'dark' : 'light');
  const fail = useCallback(() => setFailed(true), []);
  const inputProps = useMemo(() => ({ ...film, theme, captions: false, narration: false }), [film, theme]);

  useEffect(() => {
    const update = () => setTheme(colour.matches ? 'dark' : 'light');
    colour.addEventListener('change', update);
    return () => colour.removeEventListener('change', update);
  }, [colour]);

  useEffect(() => {
    const instance = player.current;
    const text = caption.current;
    if (failed || !instance || !text) return;

    const updateCaption = () => {
      const index = indexAt(film.transcript, instance.getCurrentFrame() / CANVAS.fps, cueStart);
      const cue = film.transcript[index]?.text ?? '';
      if (text.textContent !== cue) text.textContent = cue;
    };
    const updateToggle = () => {
      const playing = instance.isPlaying();
      const label = playing ? 'Pause preview' : 'Play preview';
      toggle.toggleAttribute('data-preview-playing', playing);
      toggle.setAttribute('aria-label', label);
      toggle.title = label;
    };
    const togglePlayback = () => {
      if (instance.isPlaying()) instance.pause();
      else instance.play();
    };

    instance.addEventListener('frameupdate', updateCaption);
    instance.addEventListener('play', updateToggle);
    instance.addEventListener('pause', updateToggle);
    toggle.addEventListener('click', togglePlayback);
    updateCaption();
    updateToggle();
    toggle.hidden = false;

    return () => {
      instance.removeEventListener('frameupdate', updateCaption);
      instance.removeEventListener('play', updateToggle);
      instance.removeEventListener('pause', updateToggle);
      toggle.removeEventListener('click', togglePlayback);
      toggle.hidden = true;
    };
  }, [failed, film.transcript, toggle]);

  if (failed) return null;
  return (
    <>
      <Player
        ref={player}
        component={composition}
        inputProps={inputProps}
        durationInFrames={Math.round(duration * CANVAS.fps)}
        compositionWidth={CANVAS.width}
        compositionHeight={CANVAS.height}
        fps={CANVAS.fps}
        style={{ width: '100%', height: '100%' }}
        autoPlay
        loop
        initiallyMuted
        numberOfSharedAudioTags={0}
        controls={false}
        allowFullscreen={false}
        clickToPlay={false}
        spaceKeyToPlayOrPause={false}
        browserMediaControlsBehavior={{ mode: 'do-nothing' }}
        acknowledgeRemotionLicense
        errorFallback={() => <PreviewFailure fail={fail} />}
      />
      <p ref={caption} data-preview-caption></p>
    </>
  );
}

export async function mountFeaturedPreview(
  mount: HTMLElement, toggle: HTMLButtonElement, props: FeaturedPreviewProps, signal: AbortSignal,
) {
  const composition = await loadFilm(props.slug);
  if (signal.aborted) return;

  const root = createRoot(mount);
  signal.addEventListener('abort', () => root.unmount(), { once: true });
  root.render(<FeaturedPreview composition={composition} duration={props.duration} film={props.film} toggle={toggle} />);
}

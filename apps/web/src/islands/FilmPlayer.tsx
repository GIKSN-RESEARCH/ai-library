import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import { Player, type PlayerRef } from '@remotion/player';
import { CANVAS } from '@ai-library/design/film';
import { loadFilm, type FilmInput } from '@ai-library/films/registry';
import { connectPlayer } from '../lib/player/connect-player';
import { readPreferences, type PlaybackRate, type PlayerPreferences } from '../lib/player/preferences';

interface Props {
  slug: string;
  duration: number;
  canonical: string;
  poster?: string;
  film: FilmInput;
}

interface Session {
  composition: ComponentType<FilmInput>;
  initialFrame: number;
  preferences: PlayerPreferences;
  embed: boolean;
}

function CompositionFailure({ fail }: { fail: () => void }) {
  useEffect(fail, [fail]);
  return null;
}

export default function FilmPlayer({ slug, duration, canonical, poster, film }: Props) {
  const mount = useRef<HTMLDivElement>(null);
  const player = useRef<PlayerRef>(null);
  const [session, setSession] = useState<Session>();
  const [failed, setFailed] = useState(false);
  const [speed, setSpeed] = useState<PlaybackRate>(1);
  const [theme, setTheme] = useState(film.theme);
  const [params, setParams] = useState(film.params);
  const [narration, setNarration] = useState(film.narration);
  const frameCount = Math.round(duration * CANVAS.fps);
  const fail = useCallback(() => setFailed(true), []);

  useEffect(() => {
    let disposed = false;
    const query = new URLSearchParams(location.search);
    const embed = query.get('embed') === '1';
    const preferences = readPreferences();
    if (embed) {
      preferences.speed = 1;
      preferences.muted = true;
      preferences.captions = true;
    }
    const time = Number(query.get('t'));
    const initialFrame = Number.isFinite(time)
      ? Math.max(0, Math.min(frameCount - 1, Math.round(time * CANVAS.fps)))
      : 0;

    const colour = window.matchMedia('(prefers-color-scheme: dark)');
    const updateTheme = () => setTheme(colour.matches ? 'dark' : 'light');
    updateTheme();
    colour.addEventListener('change', updateTheme);

    loadFilm(slug).then((composition) => {
      if (disposed) return;
      setSpeed(preferences.speed);
      setNarration(preferences.narration);
      setSession({ composition, initialFrame, preferences, embed });
    }).catch(() => {
      if (!disposed) fail();
    });

    return () => {
      disposed = true;
      colour.removeEventListener('change', updateTheme);
    };
  }, [slug, frameCount, fail]);

  useEffect(() => {
    const screen = mount.current?.closest<HTMLElement>('[data-film-screen]');
    if (!session || !player.current || !screen || failed) return;
    try {
      return connectPlayer({
        screen, player: player.current, film, duration, canonical, poster,
        embed: session.embed, preferences: session.preferences, setSpeed, setNarration,
        setParam: (name, value) => setParams((prev) => ({ ...prev, [name]: value })),
        onError: fail,
      });
    } catch {
      fail();
    }
  }, [session, failed, film, duration, canonical, poster, fail]);

  const inputProps = useMemo(() => ({ ...film, theme, params, narration, captions: false }), [film, theme, params, narration]);
  return (
    <div className="film-mount" ref={mount}>
      {session && !failed && (
        <div className="remotion-stage" inert>
          <Player
            ref={player}
            component={session.composition}
            inputProps={inputProps}
            durationInFrames={frameCount}
            compositionWidth={CANVAS.width}
            compositionHeight={CANVAS.height}
            fps={CANVAS.fps}
            style={{ width: '100%', height: '100%' }}
            controls={false}
            allowFullscreen={false}
            clickToPlay={false}
            doubleClickToFullscreen={false}
            spaceKeyToPlayOrPause={false}
            moveToBeginningWhenEnded={false}
            browserMediaControlsBehavior={{ mode: 'do-nothing' }}
            initialFrame={session.initialFrame}
            initiallyMuted={session.preferences.muted}
            initialVolume={session.preferences.volume}
            playbackRate={speed}
            loop={session.embed}
            autoPlay={session.embed}
            acknowledgeRemotionLicense
            errorFallback={() => <CompositionFailure fail={fail} />}
          />
        </div>
      )}
      {failed && <p className="film-error" role="status">The film could not load. Reload the page, or read the transcript below.</p>}
    </div>
  );
}

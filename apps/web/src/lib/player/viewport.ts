type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};
type FullscreenTarget = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };

export function connectViewport(
  page: HTMLElement,
  screen: HTMLElement,
  theatre: HTMLButtonElement,
  fullscreen: HTMLButtonElement,
  close: HTMLButtonElement,
  signal: AbortSignal,
) {
  const doc = document as FullscreenDocument;
  const target = screen as FullscreenTarget;
  const canTheatre = window.matchMedia('(min-width: 981px)');
  const surrounding = [
    ...Array.from(page.querySelectorAll<HTMLElement>(':scope > div')).filter((part) => !part.contains(screen)),
    ...document.querySelectorAll<HTMLElement>('.paper-top'),
  ];
  const inertBefore = new Map<HTMLElement, boolean>();
  let overlay = false;
  let returnFocus: HTMLElement | null = null;
  let pending = false;

  const native = () => (doc.fullscreenElement ?? doc.webkitFullscreenElement) === screen;

  function updateFullscreen() {
    const active = overlay || native();
    if (active) screen.dataset.filmFullscreen = overlay ? 'overlay' : 'native';
    else delete screen.dataset.filmFullscreen;
    fullscreen.setAttribute('aria-pressed', String(active));
    fullscreen.setAttribute('aria-label', active ? 'Exit full screen (f)' : 'Full screen (f)');
  }

  function setTheatre(active: boolean) {
    page.toggleAttribute('data-film-theatre', active && canTheatre.matches);
    theatre.setAttribute('aria-pressed', String(page.hasAttribute('data-film-theatre')));
  }

  function toggleTheatre() {
    if (!overlay && !native()) setTheatre(!page.hasAttribute('data-film-theatre'));
  }

  function openOverlay() {
    returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : fullscreen;
    overlay = true;
    for (const part of surrounding) {
      inertBefore.set(part, part.inert);
      part.inert = true;
    }
    screen.setAttribute('role', 'dialog');
    screen.setAttribute('aria-modal', 'true');
    document.documentElement.setAttribute('data-film-overlay', '');
    updateFullscreen();
    close.focus({ preventScroll: true });
  }

  function closeOverlay() {
    if (!overlay) return;
    overlay = false;
    for (const [part, inert] of inertBefore) part.inert = inert;
    inertBefore.clear();
    screen.setAttribute('role', 'region');
    screen.removeAttribute('aria-modal');
    document.documentElement.removeAttribute('data-film-overlay');
    updateFullscreen();
    returnFocus?.focus({ preventScroll: true });
  }

  function handleEscape() {
    if (overlay) {
      closeOverlay();
      return true;
    }
    if (native()) {
      const exit = doc.exitFullscreen ?? doc.webkitExitFullscreen;
      if (exit) void Promise.resolve(exit.call(doc)).catch(() => {});
      return true;
    }
    if (page.hasAttribute('data-film-theatre')) {
      setTheatre(false);
      return true;
    }
    return false;
  }

  async function toggleFullscreen() {
    if (overlay || native()) {
      handleEscape();
      return;
    }
    if (pending) return;
    const request = target.requestFullscreen ?? target.webkitRequestFullscreen;
    if (!request) {
      openOverlay();
      return;
    }

    pending = true;
    try {
      await request.call(target);
      updateFullscreen();
    } catch {
      if (!signal.aborted) openOverlay();
    } finally {
      pending = false;
    }
  }

  theatre.addEventListener('click', toggleTheatre, { signal });
  fullscreen.addEventListener('click', () => void toggleFullscreen(), { signal });
  close.addEventListener('click', closeOverlay, { signal });
  document.addEventListener('fullscreenchange', updateFullscreen, { signal });
  document.addEventListener('webkitfullscreenchange', updateFullscreen, { signal });
  canTheatre.addEventListener('change', () => {
    if (!canTheatre.matches) setTheatre(false);
  }, { signal });
  signal.addEventListener('abort', () => {
    closeOverlay();
    if (native()) handleEscape();
    setTheatre(false);
  }, { once: true });

  return { toggleTheatre, toggleFullscreen, handleEscape };
}

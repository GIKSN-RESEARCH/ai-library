import type { FeaturedPreviewProps } from '../islands/FeaturedPreview';

type DataSavingConnection = EventTarget & { readonly saveData?: boolean };

export function scheduleFeaturedPreview(mount: HTMLElement, toggle: HTMLButtonElement) {
  // Keep the poster on browsers that cannot schedule an idle task.
  if (typeof window.requestIdleCallback !== 'function') return;

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const connection = (navigator as Navigator & { connection?: DataSavingConnection }).connection;
  const canPreview = () => !motion.matches && !connection?.saveData && mount.isConnected;
  let paint: number | undefined;
  let idle: number | undefined;
  let active: AbortController | undefined;

  async function start() {
    idle = undefined;
    if (!canPreview()) return;
    active = new AbortController();
    const { signal } = active;

    try {
      const props: FeaturedPreviewProps = JSON.parse(mount.dataset.featuredPreview ?? '');
      const { mountFeaturedPreview } = await import('../islands/FeaturedPreview');
      if (!signal.aborted && canPreview()) await mountFeaturedPreview(mount, toggle, props, signal);
    } catch {
      // The server-rendered poster and paper link are still available.
    }
  }

  function schedule() {
    if (!canPreview()) {
      if (paint !== undefined) window.cancelAnimationFrame(paint);
      if (idle !== undefined) window.cancelIdleCallback(idle);
      active?.abort();
      paint = undefined;
      idle = undefined;
      active = undefined;
      return;
    }
    if (document.readyState !== 'complete' || paint !== undefined || idle !== undefined || active) return;

    // Let the landing page paint before asking for idle time, without forcing a deadline.
    paint = window.requestAnimationFrame(() => {
      paint = window.requestAnimationFrame(() => {
        paint = undefined;
        idle = window.requestIdleCallback(start);
      });
    });
  }

  motion.addEventListener('change', schedule);
  connection?.addEventListener('change', schedule);
  window.addEventListener('load', schedule, { once: true });
  schedule();
}

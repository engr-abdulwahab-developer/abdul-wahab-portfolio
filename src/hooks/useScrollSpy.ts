import { useEffect, useState } from 'react';

/**
 * The id of the section under the line 40% down the screen, or null. `ids` are element ids; "top" means
 * the hero (the first section of main). Runs only when `enabled` (the home page).
 */
export function useScrollSpy(ids: readonly string[], enabled: boolean): string | null {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join(' ');

  useEffect(() => {
    if (!enabled) return;
    const list = key.split(' ');
    const find = (id: string) =>
      id === 'top' ? document.querySelector<HTMLElement>('main > section:first-child') : document.getElementById(id);

    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      let current: string | null = null;
      for (const id of list) {
        const el = find(id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top <= line && r.bottom > line) {
          current = id;
          break;
        }
      }
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [key, enabled]);

  return enabled ? active : null;
}

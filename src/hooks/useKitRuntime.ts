import { useEffect } from 'react';

/*
  The design kit's runtime, started once after hydration on the page's own DOM. The kit's files are served
  as plain files from /assets (scripts/sync-kit.mjs copies them byte for byte); they are imported by URL so
  Vite never bundles or rewrites them.

  Order:
    1. motion.js   hero entrance (it must start before the 700 ms mark the head line sets), hover layer,
                   pause discs on loops. It changes DOM inside the hero's h1 and adds buttons, so it waits
                   for hydration.
    2. ui.js       the UI fragments (window, code, terminal-run); on a phone every fragment holds its
                   finished picture.
    3. moments.js  word-highlight and line-carries-colour; resolves `ready` once both are mounted.
    4. diagrams    the pulsing diagram cards.
  Then motion.refresh() picks up what the others added, and <html data-ready="1"> says the page is settled.
*/
let started = false;

const load = (path: string) => import(/* @vite-ignore */ `/assets/${path}`);

export function useKitRuntime() {
  useEffect(() => {
    if (started) return;
    started = true;
    const html = document.documentElement;
    const phone = window.matchMedia('(max-width: 639px)').matches;

    (async () => {
      let motion: { refresh?: () => void } | undefined;
      try {
        motion = (await load('motion/motion.js')).default;
      } catch (error) {
        console.error('motion.js did not load', error);
      }
      try {
        if (phone) document.querySelectorAll('[data-ui]').forEach((el) => el.setAttribute('data-ui-still', ''));
        const ui = (await load('ui/ui.js')).default;
        ui.startAll(document);
      } catch (error) {
        console.error('ui.js did not load', error);
      }
      try {
        const moments = await load('moments/moments.js');
        await moments.ready;
      } catch (error) {
        console.error('moments.js did not load', error);
      }
      try {
        await load('diagrams/mount.js');
      } catch (error) {
        console.error('diagrams did not load', error);
      }
      motion?.refresh?.();
      html.dataset.ready = '1';
    })();
  }, []);
}

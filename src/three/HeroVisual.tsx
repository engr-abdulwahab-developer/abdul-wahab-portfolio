import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { HERO } from '../content/profile';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { canRunLiveScene } from './capability';
import { POSTER_VARIANTS } from './poster-time';

/*
  The hero's stage. The server renders the poster: the stack drawn by the same scene (scripts/poster.mjs),
  in three framings, so it is the first paint and the picture every phone, tablet, software-GL browser and
  reduced-motion visitor keeps. After the page has loaded and gone idle, a visitor who passes the gate
  (capability.ts) gets the live scene over it: it compiles, draws two frames, then crossfades in 300 ms.
  It runs only while the hero is on screen and the tab is shown; the pause disc holds it (WCAG 2.2.2).
  A lost context, a failed chunk or a scene error puts the poster back.
*/
const SceneCanvas = lazy(() => import('./SceneCanvas'));

const MEDIA = {
  tall: '(max-width: 639px)',
  mid: '(max-width: 1023px), (max-aspect-ratio: 3/2)',
} as const;

const [WIDE, MID, TALL] = POSTER_VARIANTS;
const file = (name: string, w: number, ext: 'avif' | 'webp') => `/media/hero/stack-${name}-${w}.${ext}`;
const set = (v: (typeof POSTER_VARIANTS)[number], ext: 'avif' | 'webp') =>
  v.widths.map((w) => `${file(v.name, w, ext)} ${w}w`).join(', ');

const ICON_PAUSE = (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <rect x="4.25" y="3.25" width="2.75" height="9.5" rx="0.9" />
    <rect x="9" y="3.25" width="2.75" height="9.5" rx="0.9" />
  </svg>
);
const ICON_PLAY = (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <path d="M5.25 3.7v8.6c0 .62.68 1 1.2.66l6.5-4.3c.47-.31.47-1 0-1.32l-6.5-4.3c-.52-.34-1.2.04-1.2.66Z" />
  </svg>
);

class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override componentDidCatch() {
    this.props.onError();
  }
  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function HeroVisual() {
  const wide = useMediaQuery('(min-width: 1024px)', false);
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)', false);
  const [allowed, setAllowed] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [frozen, setFrozen] = useState(false);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const [shown, setShown] = useState(true);
  const picture = useRef<HTMLPictureElement>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const scroll = useRef(0);

  // the gate runs once the page has loaded and the main thread is idle
  useEffect(() => {
    let cancelled = false;
    let idle = 0;
    let timer = 0;
    const run = () => {
      if (!cancelled && canRunLiveScene()) setAllowed(true);
    };
    const start = () => {
      if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(run, { timeout: 2500 });
      else timer = window.setTimeout(run, 300);
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener('load', start);
      if (idle) window.cancelIdleCallback(idle);
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  const live = allowed && wide && !reduced && !failed;

  // while live: on screen or not, the tab shown or not, the pointer over the hero, the hero's scroll
  useEffect(() => {
    const stage = picture.current?.parentElement;
    const hero = stage?.closest('section');
    if (!live || !stage || !hero) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '64px' });
    io.observe(stage);
    const onVisibility = () => setShown(document.visibilityState === 'visible');
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const r = stage.getBoundingClientRect();
      pointer.current = {
        x: clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1),
        y: clamp(1 - ((e.clientY - r.top) / r.height) * 2, -1, 1),
      };
    };
    const onLeave = () => {
      pointer.current = null;
    };
    const onScroll = () => {
      const r = hero.getBoundingClientRect();
      scroll.current = clamp(-r.top / Math.max(1, r.height), 0, 1);
    };
    onScroll();
    document.addEventListener('visibilitychange', onVisibility);
    hero.addEventListener('pointermove', onMove, { passive: true });
    hero.addEventListener('pointerleave', onLeave);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('scroll', onScroll);
    };
  }, [live]);

  const running = live && visible && shown && !paused && !frozen;
  const showing = live && ready;
  const label = `${paused ? 'Play' : 'Pause'} animation`;

  return (
    <>
      <picture ref={picture} className={showing ? 'is-under' : undefined}>
        <source media={MEDIA.tall} type="image/avif" srcSet={set(TALL, 'avif')} sizes="100vw" />
        <source media={MEDIA.tall} type="image/webp" srcSet={set(TALL, 'webp')} sizes="100vw" />
        <source media={MEDIA.mid} type="image/avif" srcSet={set(MID, 'avif')} sizes="100vw" />
        <source media={MEDIA.mid} type="image/webp" srcSet={set(MID, 'webp')} sizes="100vw" />
        <source type="image/avif" srcSet={set(WIDE, 'avif')} sizes="100vw" />
        <img
          src={file(WIDE.name, 1600, 'webp')}
          srcSet={set(WIDE, 'webp')}
          sizes="100vw"
          width={WIDE.width}
          height={WIDE.height}
          alt={HERO.posterAlt}
          fetchPriority="high"
        />
      </picture>
      {live && (
        <div data-scene="stack" className={`stack-live${showing ? ' is-ready' : ''}`} aria-hidden="true">
          <SceneBoundary onError={() => setFailed(true)}>
            <Suspense fallback={null}>
              <SceneCanvas
                running={running}
                pointer={pointer}
                scroll={scroll}
                onReadyChange={setReady}
                onLost={() => setFailed(true)}
                onFallback={() => setFrozen(true)}
              />
            </Suspense>
          </SceneBoundary>
        </div>
      )}
      {showing && !frozen && (
        <button
          type="button"
          className={`loop-pause stack-pause${paused ? ' is-paused' : ''}`}
          aria-label={label}
          title={label}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? ICON_PLAY : ICON_PAUSE}
        </button>
      )}
    </>
  );
}

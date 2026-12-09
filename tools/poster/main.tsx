import { useEffect, useMemo, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useThree } from '@react-three/fiber';
import { buildLayout, type LayoutKind } from '../../src/three/graph';
import { buildAtlas, type Atlas } from '../../src/three/atlas';
import { StackScene } from '../../src/three/StackScene';
import { FIT_MARGIN, POSTER_TIME } from '../../src/three/poster-time';
import '../../src/styles/fonts.css';

/*
  The poster stage (dev only). scripts/poster.mjs opens it at the frame's size with the query:
    layout=row|column   the layout of the stack
    focus=a,b,c         the tool ids lit (a project's cover); the rest of the stack dims
    particles=300       the dust, as the live scene's top tier
  It draws the same StackScene as the live hero at the same clock (POSTER_TIME), with no pointer and no
  scroll, then sets window.__posterReady for the screenshot.
*/
declare global {
  interface Window {
    __posterReady?: boolean;
    __posterError?: string;
  }
}

const query = new URLSearchParams(window.location.search);
const KIND = (query.get('layout') === 'column' ? 'column' : 'row') as LayoutKind;
const FOCUS = query.get('focus') ? query.get('focus')!.split(',') : null;
const PARTICLES = Number(query.get('particles') ?? 300);

function Done() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    let frames = 0;
    gl.compileAsync(scene, camera)
      .then(() => {
        const tick = () => {
          invalidate();
          frames += 1;
          if (frames < 4) requestAnimationFrame(tick);
          else requestAnimationFrame(() => (window.__posterReady = true));
        };
        tick();
      })
      .catch((e) => (window.__posterError = String(e)));
  }, [gl, scene, camera, invalidate]);
  return null;
}

function Poster({ atlas }: { atlas: Atlas }) {
  const layout = useMemo(() => buildLayout(KIND), []);
  const clock = useRef(POSTER_TIME);
  return (
    <Canvas
      flat
      frameloop="demand"
      dpr={window.devicePixelRatio}
      gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
      camera={{ fov: layout.camera.fov, near: 0.1, far: 200, position: [0, 0, 30] }}
    >
      <StackScene layout={layout} atlas={atlas} focus={FOCUS} particles={PARTICLES} clock={clock} margin={FIT_MARGIN} />
      <Done />
    </Canvas>
  );
}

buildAtlas()
  .then((atlas) => createRoot(document.getElementById('stage')!).render(<Poster atlas={atlas} />))
  .catch((e) => (window.__posterError = String(e)));

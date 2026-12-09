import { use, useEffect, useRef, useState, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei/core/PerformanceMonitor';
import { buildLayout } from './graph';
import { buildAtlas, type Atlas } from './atlas';
import { StackScene } from './StackScene';
import { POSTER_TIME } from './poster-time';

/*
  The live root, loaded only after the page has loaded, gone idle and passed the capability gate
  (capability.ts). The poster stays under it until two frames are on screen.
  Quality falls in steps while the frame rate stays low: the pixel ratio first, then the dust; a further
  drop, or a rate that keeps flipping, freezes the scene on its last frame.
*/
const TIERS = [
  { dpr: 1.5, particles: 300 },
  { dpr: 1, particles: 120 },
  { dpr: 1, particles: 0 },
];

const LAYOUT = buildLayout('row');
let atlasPromise: Promise<Atlas> | null = null;
const getAtlas = () => (atlasPromise ??= buildAtlas());

export interface SceneCanvasProps {
  /** the hero is on screen, the tab is shown and nobody paused it */
  running: boolean;
  pointer: MutableRefObject<{ x: number; y: number } | null>;
  scroll: MutableRefObject<number>;
  /** true once two frames are on screen; false again when the scene goes */
  onReadyChange: (ready: boolean) => void;
  onLost: () => void;
  onFallback: () => void;
}

/** the comets' clock: it moves only while the scene runs, so a pause holds the picture */
function Clock({ clock, running }: { clock: MutableRefObject<number>; running: boolean }) {
  useFrame((_, delta) => {
    if (running) clock.current += Math.min(delta, 0.1);
  });
  return null;
}

/** compiles every shader before the first frame shows, then reports after two frames */
function Ready({ onReadyChange }: { onReadyChange: (ready: boolean) => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    let alive = true;
    let raf = 0;
    gl.compileAsync(scene, camera)
      .catch(() => undefined)
      .then(() => {
        if (!alive) return;
        invalidate();
        raf = requestAnimationFrame(() => {
          invalidate();
          raf = requestAnimationFrame(() => {
            if (alive) onReadyChange(true);
          });
        });
      });
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      onReadyChange(false);
    };
  }, [gl, scene, camera, invalidate, onReadyChange]);
  return null;
}

export default function SceneCanvas({ running, pointer, scroll, onReadyChange, onLost, onFallback }: SceneCanvasProps) {
  const atlas = use(getAtlas());
  const [tier, setTier] = useState(0);
  const clock = useRef(POSTER_TIME);
  const tierNow = useRef(0);
  const lost = useRef(onLost);
  const fallback = useRef(onFallback);
  useEffect(() => {
    tierNow.current = tier;
    lost.current = onLost;
    fallback.current = onFallback;
  });

  const decline = () => {
    if (tierNow.current >= TIERS.length - 1) fallback.current();
    else setTier(tierNow.current + 1);
  };
  const incline = () => setTier((t) => Math.max(0, t - 1));

  return (
    <Canvas
      flat
      dpr={[1, TIERS[tier].dpr]}
      frameloop={running ? 'always' : 'demand'}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true }}
      camera={{ fov: LAYOUT.camera.fov, near: 0.1, far: 200, position: [0, 0, 30] }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.domElement.addEventListener('webglcontextlost', () => lost.current(), { once: true });
      }}
    >
      {running && (
        <PerformanceMonitor
          ms={150}
          iterations={10}
          flipflops={4}
          onDecline={decline}
          onIncline={incline}
          onFallback={() => fallback.current()}
        />
      )}
      <Clock clock={clock} running={running} />
      <StackScene
        layout={LAYOUT}
        atlas={atlas}
        particles={TIERS[tier].particles}
        clock={clock}
        pointer={pointer}
        scroll={scroll}
        interactive
      />
      <Ready onReadyChange={onReadyChange} />
    </Canvas>
  );
}

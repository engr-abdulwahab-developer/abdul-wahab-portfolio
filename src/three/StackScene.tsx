import { useEffect, useLayoutEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei/web/Html';
import { useCursor } from '@react-three/drei/web/useCursor';
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Shape,
  ShapeGeometry,
  ShaderMaterial,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  PANEL,
  TILE,
  edgePaths,
  onPanel,
  type PanelPlacement,
  type StackLayout,
  type TilePlacement,
  type Vec3,
} from './graph';
import type { Atlas } from './atlas';
import { FIT_MARGIN } from './poster-time';

const BONE = new Color('#e3e2da');
const SAGE = new Color('#9fc7b8');
const TILE_LIT = new Color('#efeee8');
const TILE_DIM = new Color('#5d635f');

export interface SceneProps {
  layout: StackLayout;
  atlas: Atlas;
  /** tool ids lit; the rest of the stack dims (project covers). null: all lit */
  focus?: string[] | null;
  /** dust particles in the air around the stack (quality tier) */
  particles: number;
  /** the comets' clock, in seconds; the driver advances it */
  clock: MutableRefObject<number>;
  /** the pointer over the hero, -1..1 on each axis (null when away) */
  pointer?: MutableRefObject<{ x: number; y: number } | null>;
  /** 0..1, how far the hero has scrolled out */
  scroll?: MutableRefObject<number>;
  /** hover labels on the tiles (the live scene) */
  interactive?: boolean;
  /** how much of the view the stack fills, across and down */
  margin?: [number, number];
}

const v3 = (a: Vec3) => new Vector3(a[0], a[1], a[2]);

function panelMatrix(p: PanelPlacement, out = 0): Matrix4 {
  const m = new Matrix4().makeBasis(v3(p.u), v3(p.v), v3(p.w));
  m.scale(new Vector3(p.scale, p.scale, p.scale));
  const pos = v3(p.position).addScaledVector(v3(p.w), out);
  m.setPosition(pos);
  return m;
}

function roundRect(w: number, h: number, r: number): Shape {
  const s = new Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/* a translucent sheet: a little denser towards its rim and its top, like edge-lit acrylic */
const panelVertex = /* glsl */ `
  attribute float aLit;
  varying vec2 vP;
  varying float vLit;
  void main() {
    vP = position.xy;
    vLit = aLit;
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  }
`;
const panelFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uRim;
  uniform vec2 uHalf;
  uniform float uRadius;
  varying vec2 vP;
  varying float vLit;
  float sdRoundRect(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }
  void main() {
    float inside = -sdRoundRect(vP, uHalf, uRadius);
    float rim = smoothstep(0.24, 0.0, inside);
    float top = 0.5 + 0.5 * vP.y / uHalf.y;
    float a = (0.035 + 0.045 * top + rim * 0.14) * mix(0.45, 1.0, vLit);
    vec3 c = mix(uColor, uRim, rim * 0.6 * vLit);
    gl_FragColor = vec4(c, a);
    #include <colorspace_fragment>
  }
`;

/* comets: each a head and a short tail of points riding a quadratic curve; they run for 45% of their cycle */
const cometVertex = /* glsl */ `
  attribute vec3 aA;
  attribute vec3 aC;
  attribute vec3 aB;
  attribute float aPhase;
  attribute float aSpeed;
  attribute float aTrail;
  attribute float aDir;
  attribute vec4 aColor;
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  varying vec4 vColor;
  vec3 bez(vec3 a, vec3 c, vec3 b, float t) {
    float s = 1.0 - t;
    return s * s * a + 2.0 * s * t * c + t * t * b;
  }
  void main() {
    float cyc = fract(uTime * aSpeed + aPhase);
    float t = cyc / 0.45 - aTrail * 0.013;
    float alive = step(0.0, t) * step(t, 1.0);
    t = clamp(t, 0.0, 1.0);
    float ends = smoothstep(0.0, 0.06, t) * smoothstep(1.0, 0.94, t);
    float k = aDir > 0.0 ? t : 1.0 - t;
    vec4 mv = modelViewMatrix * vec4(bez(aA, aC, aB, k), 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixelRatio * (1.0 - aTrail * 0.075) * (14.0 / max(1.0, -mv.z));
    vColor = vec4(aColor.rgb, aColor.a * alive * ends * (1.0 - aTrail / 11.0));
  }
`;
const cometFragment = /* glsl */ `
  varying vec4 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.05, d);
    gl_FragColor = vec4(vColor.rgb, vColor.a * a);
    #include <colorspace_fragment>
  }
`;

/* dust in the air, drifting slowly */
const dustVertex = /* glsl */ `
  attribute float aSeed;
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    float s = aSeed * 6.2831;
    p += vec3(sin(uTime * 0.11 + s), cos(uTime * 0.09 + s * 1.7), sin(uTime * 0.07 + s * 2.3)) * 0.18;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (1.0 + aSeed * 1.4) * uPixelRatio;
    vAlpha = 0.12 + 0.22 * fract(aSeed * 13.7);
  }
`;
const dustFragment = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(uColor, vAlpha * smoothstep(0.5, 0.1, d));
    #include <colorspace_fragment>
  }
`;

/** where a tile's name floats: above the tile on its panel, a little off the face */
function tagPosition(t: TilePlacement): Vec3 {
  const p = v3(t.position)
    .addScaledVector(v3(t.panel.v), 0.56 * t.panel.scale)
    .addScaledVector(v3(t.panel.w), (TILE.depth + 0.12) * t.panel.scale);
  return [p.x, p.y, p.z];
}

/** a seeded random sequence, so the poster and the live scene agree */
function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function StackScene({
  layout,
  atlas,
  focus = null,
  particles,
  clock,
  pointer,
  scroll,
  interactive = false,
  margin = FIT_MARGIN,
}: SceneProps) {
  const lit = useMemo(() => (focus ? new Set(focus) : null), [focus]);
  const isLit = (id: string) => !lit || lit.has(id);
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);
  const dpr = useThree((s) => s.viewport.dpr);
  const rig = useRef<Group>(null);
  const base = useRef({ pos: new Vector3(), target: new Vector3(), dir: new Vector3(), dist: 10 });
  const [hover, setHover] = useState<number | null>(null);
  useCursor(hover !== null);

  /* ---------------------------------------------------------------- geometry, built once per layout */
  const built = useMemo(() => {
    const { panels, tiles } = layout;
    const panelLit = panels.map((p) => (p.layer.tiles.some((t) => isLit(t.id)) ? 1 : 0));

    // panels: one instanced sheet
    const sheet = new ShapeGeometry(roundRect(PANEL.w, PANEL.h, PANEL.r), 6);
    const sheetMat = new ShaderMaterial({
      vertexShader: panelVertex,
      fragmentShader: panelFragment,
      uniforms: {
        uColor: { value: BONE.clone() },
        uRim: { value: SAGE.clone() },
        uHalf: { value: [PANEL.w / 2, PANEL.h / 2] },
        uRadius: { value: PANEL.r },
      },
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
    });
    const sheets = new InstancedMesh(sheet, sheetMat, panels.length);
    panels.forEach((p, i) => sheets.setMatrixAt(i, panelMatrix(p)));
    sheet.setAttribute('aLit', new InstancedBufferAttribute(new Float32Array(panelLit), 1));
    sheets.renderOrder = 1;

    // panel outlines and their dot grid
    const outline = roundRect(PANEL.w, PANEL.h, PANEL.r).getSpacedPoints(96);
    const linePos: number[] = [];
    const lineCol: number[] = [];
    const dotPos: number[] = [];
    const dotCol: number[] = [];
    panels.forEach((p, i) => {
      const m = panelMatrix(p);
      const a = panelLit[i] ? 0.42 : 0.16;
      for (let k = 0; k < outline.length - 1; k++) {
        for (const q of [outline[k], outline[k + 1]]) {
          const v = new Vector3(q.x, q.y, 0).applyMatrix4(m);
          linePos.push(v.x, v.y, v.z);
          lineCol.push(BONE.r, BONE.g, BONE.b, a);
        }
      }
      const cols = 15;
      const rows = 9;
      for (let cx = 0; cx < cols; cx++) {
        for (let cy = 0; cy < rows; cy++) {
          const x = (cx / (cols - 1) - 0.5) * (PANEL.w - 0.5);
          const y = (cy / (rows - 1) - 0.5) * (PANEL.h - 0.5);
          const v = new Vector3(x, y, 0).applyMatrix4(m);
          dotPos.push(v.x, v.y, v.z);
          dotCol.push(BONE.r, BONE.g, BONE.b, panelLit[i] ? 0.3 : 0.12);
        }
      }
    });
    const lineGeo = new BufferGeometry();
    lineGeo.setAttribute('position', new BufferAttribute(new Float32Array(linePos), 3));
    lineGeo.setAttribute('color', new BufferAttribute(new Float32Array(lineCol), 4));
    const lines = new LineSegments(
      lineGeo,
      new LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }),
    );
    const dotGeo = new BufferGeometry();
    dotGeo.setAttribute('position', new BufferAttribute(new Float32Array(dotPos), 3));
    dotGeo.setAttribute('color', new BufferAttribute(new Float32Array(dotCol), 4));
    const dots = new Points(
      dotGeo,
      new PointsMaterial({
        size: 1.6,
        sizeAttenuation: false,
        vertexColors: true,
        transparent: true,
        depthWrite: false,
      }),
    );

    // the panels' names, printed on their faces at the top left
    const labelPos: number[] = [];
    const labelUv: number[] = [];
    const labelCol: number[] = [];
    const labelIdx: number[] = [];
    panels.forEach((p, i) => {
      const r = atlas.labels.get(p.layer.id);
      if (!r) return;
      const hgt = 0.22;
      const wid = hgt * r.aspect;
      const x0 = -PANEL.w / 2 + 0.2;
      const y1 = PANEL.h / 2 - 0.16;
      const corners: [number, number, number, number][] = [
        [x0, y1 - hgt, r.u0, r.v0],
        [x0 + wid, y1 - hgt, r.u1, r.v0],
        [x0 + wid, y1, r.u1, r.v1],
        [x0, y1, r.u0, r.v1],
      ];
      const start = labelPos.length / 3;
      for (const [x, y, u, v] of corners) {
        const w = new Vector3(...onPanel(p, x, y, 0.004));
        labelPos.push(w.x, w.y, w.z);
        labelUv.push(u, v);
        labelCol.push(1, 1, 1, panelLit[i] ? 0.86 : 0.3);
      }
      labelIdx.push(start, start + 1, start + 2, start, start + 2, start + 3);
    });
    const labelGeo = new BufferGeometry();
    labelGeo.setAttribute('position', new BufferAttribute(new Float32Array(labelPos), 3));
    labelGeo.setAttribute('uv', new BufferAttribute(new Float32Array(labelUv), 2));
    labelGeo.setAttribute('color', new BufferAttribute(new Float32Array(labelCol), 4));
    labelGeo.setIndex(labelIdx);
    const labels = new Mesh(
      labelGeo,
      new MeshBasicMaterial({
        map: atlas.texture,
        color: BONE,
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
      }),
    );
    labels.renderOrder = 2;

    // tiles: instanced bodies, and their marks as one textured mesh
    const body = new RoundedBoxGeometry(TILE.size, TILE.size, TILE.depth, 3, 0.075);
    const bodies = new InstancedMesh(body, new MeshStandardMaterial({ roughness: 0.6, metalness: 0 }), tiles.length);
    const iconPos: number[] = [];
    const iconUv: number[] = [];
    const iconCol: number[] = [];
    const iconIdx: number[] = [];
    tiles.forEach((t, i) => {
      // each tile stands on its panel's face, its mark printed on its top
      const m = new Matrix4().makeBasis(v3(t.panel.u), v3(t.panel.v), v3(t.panel.w));
      m.scale(new Vector3(t.panel.scale, t.panel.scale, t.panel.scale));
      m.setPosition(v3(t.position).addScaledVector(v3(t.panel.w), (TILE.depth / 2) * t.panel.scale));
      bodies.setMatrixAt(i, m);
      bodies.setColorAt(i, isLit(t.tile.id) ? TILE_LIT : TILE_DIM);
      const r = atlas.icons.get(t.tile.id)!;
      const half = (TILE.icon / 2) * t.panel.scale;
      const out = (TILE.depth + 0.004) * t.panel.scale;
      const c = v3(t.position).addScaledVector(v3(t.panel.w), out);
      const U = v3(t.panel.u).multiplyScalar(half);
      const V = v3(t.panel.v).multiplyScalar(half);
      const start = iconPos.length / 3;
      const quad: [Vector3, number, number][] = [
        [c.clone().sub(U).sub(V), r.u0, r.v0],
        [c.clone().add(U).sub(V), r.u1, r.v0],
        [c.clone().add(U).add(V), r.u1, r.v1],
        [c.clone().sub(U).add(V), r.u0, r.v1],
      ];
      for (const [p, u, v] of quad) {
        iconPos.push(p.x, p.y, p.z);
        iconUv.push(u, v);
        iconCol.push(1, 1, 1, isLit(t.tile.id) ? 1 : 0.4);
      }
      iconIdx.push(start, start + 1, start + 2, start, start + 2, start + 3);
    });
    bodies.instanceMatrix.needsUpdate = true;
    if (bodies.instanceColor) bodies.instanceColor.needsUpdate = true;
    const iconGeo = new BufferGeometry();
    iconGeo.setAttribute('position', new BufferAttribute(new Float32Array(iconPos), 3));
    iconGeo.setAttribute('uv', new BufferAttribute(new Float32Array(iconUv), 2));
    iconGeo.setAttribute('color', new BufferAttribute(new Float32Array(iconCol), 4));
    iconGeo.setIndex(iconIdx);
    const icons = new Mesh(
      iconGeo,
      new MeshBasicMaterial({ map: atlas.texture, vertexColors: true, transparent: true, depthWrite: false }),
    );
    icons.renderOrder = 3;

    // edges and comets
    const paths = edgePaths(layout);
    const edgePos: number[] = [];
    const edgeCol: number[] = [];
    const SEG = 24;
    const A: number[] = [];
    const C: number[] = [];
    const B: number[] = [];
    const phase: number[] = [];
    const speed: number[] = [];
    const trail: number[] = [];
    const dir: number[] = [];
    const col: number[] = [];
    const cometPos: number[] = [];
    const rand = seeded(7);
    const order = ['clients', 'edge', 'api', 'services', 'data', 'agents'];
    paths.forEach((e) => {
      const on = isLit(e.from.tile.id) && isLit(e.to.tile.id);
      const base = e.kind === 'agent' ? SAGE : BONE;
      const alpha = on ? (e.kind === 'agent' ? 0.36 : 0.24) : 0.07;
      for (let k = 0; k < SEG; k++) {
        for (const t of [k / SEG, (k + 1) / SEG]) {
          const s = 1 - t;
          for (let j = 0; j < 3; j++) edgePos.push(s * s * e.a[j] + 2 * s * t * e.c[j] + t * t * e.b[j]);
          edgeCol.push(base.r, base.g, base.b, alpha);
        }
      }
      if (!on) return;
      // a request runs out (sage) and its answer comes back (bone) half a cycle later; the ripple starts at the clients
      const step = order.indexOf(e.from.layer) * 0.11;
      const runs: [number, Color, number][] =
        e.kind === 'agent'
          ? [
              [1, SAGE, 0.95],
              [-1, SAGE, 0.6],
            ]
          : [
              [1, SAGE, 1],
              [-1, BONE, 0.75],
            ];
      runs.forEach(([d, color, a], n) => {
        const ph = step + n * 0.5 + rand() * 0.08;
        for (let tr = 0; tr < 10; tr++) {
          A.push(...e.a);
          C.push(...e.c);
          B.push(...e.b);
          cometPos.push(...e.a);
          phase.push(ph);
          speed.push(0.25);
          trail.push(tr);
          dir.push(d);
          col.push(color.r, color.g, color.b, a);
        }
      });
    });
    const edgeGeo = new BufferGeometry();
    edgeGeo.setAttribute('position', new BufferAttribute(new Float32Array(edgePos), 3));
    edgeGeo.setAttribute('color', new BufferAttribute(new Float32Array(edgeCol), 4));
    const edges = new LineSegments(
      edgeGeo,
      new LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }),
    );

    const cometGeo = new BufferGeometry();
    cometGeo.setAttribute('position', new BufferAttribute(new Float32Array(cometPos), 3));
    cometGeo.setAttribute('aA', new BufferAttribute(new Float32Array(A), 3));
    cometGeo.setAttribute('aC', new BufferAttribute(new Float32Array(C), 3));
    cometGeo.setAttribute('aB', new BufferAttribute(new Float32Array(B), 3));
    cometGeo.setAttribute('aPhase', new BufferAttribute(new Float32Array(phase), 1));
    cometGeo.setAttribute('aSpeed', new BufferAttribute(new Float32Array(speed), 1));
    cometGeo.setAttribute('aTrail', new BufferAttribute(new Float32Array(trail), 1));
    cometGeo.setAttribute('aDir', new BufferAttribute(new Float32Array(dir), 1));
    cometGeo.setAttribute('aColor', new BufferAttribute(new Float32Array(col), 4));
    const cometMat = new ShaderMaterial({
      vertexShader: cometVertex,
      fragmentShader: cometFragment,
      uniforms: { uTime: { value: 0 }, uSize: { value: 11 }, uPixelRatio: { value: 1 } },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    const comets = new Points(cometGeo, cometMat);
    comets.frustumCulled = false;
    comets.renderOrder = 4;

    // the points the camera keeps in view
    const fitPoints: Vector3[] = [];
    panels.forEach((p) => {
      for (const [x, y] of [
        [-PANEL.w / 2, -PANEL.h / 2],
        [PANEL.w / 2, -PANEL.h / 2],
        [PANEL.w / 2, PANEL.h / 2],
        [-PANEL.w / 2, PANEL.h / 2],
      ]) {
        fitPoints.push(new Vector3(...onPanel(p, x, y, 0)));
        fitPoints.push(new Vector3(...onPanel(p, x, y, TILE.depth)));
      }
    });
    const box = { min: new Vector3(Infinity, Infinity, Infinity), max: new Vector3(-Infinity, -Infinity, -Infinity) };
    fitPoints.forEach((v) => {
      box.min.min(v);
      box.max.max(v);
    });

    return { sheets, lines, dots, labels, bodies, icons, edges, comets, cometMat, fitPoints, box, tiles };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout, atlas, lit]);

  /* ---------------------------------------------------------------- dust, rebuilt when the tier changes */
  const dust = useMemo(() => {
    if (!particles) return null;
    const rand = seeded(42);
    const { min, max } = built.box;
    const pad = 1.6;
    const pos = new Float32Array(particles * 3);
    const seed = new Float32Array(particles);
    for (let i = 0; i < particles; i++) {
      pos[i * 3] = min.x - pad + rand() * (max.x - min.x + pad * 2);
      pos[i * 3 + 1] = min.y - pad + rand() * (max.y - min.y + pad * 2);
      pos[i * 3 + 2] = min.z - pad + rand() * (max.z - min.z + pad * 2);
      seed[i] = rand();
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(pos, 3));
    geo.setAttribute('aSeed', new BufferAttribute(seed, 1));
    const mat = new ShaderMaterial({
      vertexShader: dustVertex,
      fragmentShader: dustFragment,
      uniforms: { uTime: { value: 0 }, uPixelRatio: { value: 1 }, uColor: { value: BONE.clone() } },
      transparent: true,
      depthWrite: false,
    });
    const points = new Points(geo, mat);
    points.frustumCulled = false;
    return { points, mat };
  }, [particles, built.box]);

  useEffect(
    () => () => {
      const objects: Object3D[] = [
        built.sheets,
        built.lines,
        built.dots,
        built.labels,
        built.bodies,
        built.icons,
        built.edges,
        built.comets,
      ];
      objects.forEach((o) => {
        const any = o as unknown as { geometry?: BufferGeometry; material?: { dispose(): void } };
        any.geometry?.dispose();
        any.material?.dispose();
      });
    },
    [built],
  );
  useEffect(
    () => () => {
      dust?.points.geometry.dispose();
      dust?.mat.dispose();
    },
    [dust],
  );

  /* ---------------------------------------------------------------- the camera fits the stack to the view */
  useLayoutEffect(() => {
    const { dir: d, target: t, fov } = layout.camera;
    const dir = v3(d);
    const target = v3(t);
    camera.fov = fov;
    camera.aspect = size.width / Math.max(1, size.height);
    camera.near = 0.1;
    camera.far = 200;
    camera.updateProjectionMatrix();
    const [mx, my] = margin;
    const p = new Vector3();
    const right = new Vector3();
    const up = new Vector3();
    let dist = 14;
    for (let k = 0; k < 10; k++) {
      camera.position.copy(target).addScaledVector(dir, dist);
      camera.lookAt(target);
      camera.updateMatrixWorld(true);
      let x0 = Infinity;
      let x1 = -Infinity;
      let y0 = Infinity;
      let y1 = -Infinity;
      for (const q of built.fitPoints) {
        p.copy(q).project(camera);
        x0 = Math.min(x0, p.x);
        x1 = Math.max(x1, p.x);
        y0 = Math.min(y0, p.y);
        y1 = Math.max(y1, p.y);
      }
      const halfH = Math.tan((fov * Math.PI) / 360) * dist;
      const halfW = halfH * camera.aspect;
      right.setFromMatrixColumn(camera.matrixWorld, 0);
      up.setFromMatrixColumn(camera.matrixWorld, 1);
      target.addScaledVector(right, ((x0 + x1) / 2) * halfW * 0.85).addScaledVector(up, ((y0 + y1) / 2) * halfH * 0.85);
      dist *= Math.max((x1 - x0) / 2 / mx, (y1 - y0) / 2 / my);
    }
    camera.position.copy(target).addScaledVector(dir, dist);
    camera.lookAt(target);
    base.current = { pos: camera.position.clone(), target: target.clone(), dir: dir.clone(), dist };
    if (rig.current) rig.current.position.set(0, 0, 0);
  }, [layout, camera, size.width, size.height, built.fitPoints, margin]);

  /* ---------------------------------------------------------------- per frame: clock, tilt, dolly */
  const tilt = useRef({ x: 0, y: 0 });
  useFrame((_, delta) => {
    const time = clock.current;
    built.cometMat.uniforms.uTime.value = time;
    built.cometMat.uniforms.uPixelRatio.value = dpr;
    if (dust) {
      dust.mat.uniforms.uTime.value = time;
      dust.mat.uniforms.uPixelRatio.value = dpr;
    }
    const g = rig.current;
    if (!g) return;
    // the pointer turns the stack up to 7 degrees, damped; at rest it sways a little
    const aim = pointer?.current;
    const k = 1 - Math.exp(-Math.min(delta, 0.1) * 3.2);
    tilt.current.x += ((aim ? aim.y * 0.07 : 0) - tilt.current.x) * k;
    tilt.current.y += ((aim ? aim.x * 0.12 : 0) - tilt.current.y) * k;
    const sway = Math.sin(time * 0.35) * 0.012;
    const b = base.current;
    g.position.copy(b.target);
    g.rotation.set(tilt.current.x, tilt.current.y + sway, 0);
    g.children[0]?.position.copy(b.target).multiplyScalar(-1);
    // as the hero scrolls out, the camera moves in a little and drops
    const s = scroll?.current ?? 0;
    camera.position.copy(b.target).addScaledVector(b.dir, b.dist * (1 - 0.1 * s));
    camera.position.y -= s * 0.6;
    camera.lookAt(b.target);
  });

  const onMove = (e: ThreeEvent<PointerEvent>) => {
    if (!interactive) return;
    e.stopPropagation();
    setHover(e.instanceId ?? null);
  };
  const hovered = hover !== null ? built.tiles[hover] : null;

  return (
    <>
      <ambientLight intensity={1.9} />
      <directionalLight position={[-6, 5, 4]} intensity={2} />
      <group ref={rig}>
        <group>
          <primitive object={built.sheets} />
          <primitive object={built.lines} />
          <primitive object={built.dots} />
          <primitive object={built.edges} />
          <primitive object={built.bodies} onPointerMove={onMove} onPointerOut={() => interactive && setHover(null)} />
          <primitive object={built.icons} />
          <primitive object={built.labels} />
          <primitive object={built.comets} />
          {dust && <primitive object={dust.points} />}
          {hovered && (
            <Html
              position={tagPosition(hovered)}
              center
              zIndexRange={[4, 0]}
              className="stack-tag"
              style={{ pointerEvents: 'none' }}
            >
              {hovered.tile.label}
            </Html>
          )}
        </group>
      </group>
    </>
  );
}

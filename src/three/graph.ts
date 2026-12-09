/*
  "The stack, exploded": the hero's 3D object as data. Five layers in the order a request meets them
  (the clients, the edge server, the APIs, the services, the data), each a translucent panel carrying the
  real marks of the tools Abdul uses there (LinkedIn and his brief only), plus the AI agents' panel that
  reaches into the API and the data. Edges are the paths between tools; comets run along them.

  Two layouts of the same graph:
    row     the panels stand side by side, the request running left to right (wide hero stage, covers)
    column  the panels lie stacked, top to bottom (the phone's portrait poster)
  Everything here is plain numbers, so the live scene, the poster renderer and the tests share it.
*/
export type LayerId = 'clients' | 'edge' | 'api' | 'services' | 'data' | 'agents';
export type LayoutKind = 'row' | 'column';
export type Vec3 = [number, number, number];

export interface TileDef {
  id: string;
  /** a file in public/assets/icons */
  icon: string;
  /** the icon's natural size at 40px (icons.mjs), for its aspect */
  w: number;
  h: number;
  label: string;
}

export interface LayerDef {
  id: LayerId;
  label: string;
  tiles: TileDef[];
}

const T = (id: string, icon: string, w: number, h: number, label: string): TileDef => ({ id, icon, w, h, label });

export const LAYERS: LayerDef[] = [
  {
    id: 'clients',
    label: 'Clients',
    tiles: [
      T('react', 'react.svg', 40, 36, 'React web app'),
      T('ios', 'apple.svg', 33, 40, 'iOS app in React Native'),
      T('android', 'android.svg', 40, 23, 'Android app in React Native'),
    ],
  },
  {
    id: 'edge',
    label: 'Server',
    tiles: [
      T('nginx', 'nginx.svg', 35, 40, 'nginx reverse proxy'),
      T('ubuntu', 'ubuntu.svg', 40, 40, 'Ubuntu VPS'),
      T('pm2', 'pm2-icon.svg', 40, 33, 'PM2 process manager'),
    ],
  },
  {
    id: 'api',
    label: 'APIs',
    tiles: [
      T('laravel', 'laravel.svg', 39, 40, 'Laravel REST API'),
      T('nodejs', 'nodejs.svg', 35, 40, 'Node.js API'),
      T('express', 'si-express.svg', 40, 30, 'Express'),
    ],
  },
  {
    id: 'services',
    label: 'Services',
    tiles: [
      T('socketio', 'socket.io.svg', 40, 40, 'Socket.IO real-time'),
      T('stripe', 'stripe.svg', 40, 17, 'Stripe payments'),
    ],
  },
  {
    id: 'data',
    label: 'Data',
    tiles: [
      T('mysql', 'mysql.svg', 40, 39, 'MySQL'),
      T('mongodb', 'mongodb.svg', 19, 40, 'MongoDB'),
      T('awss3', 'aws-s3.svg', 40, 40, 'AWS S3 files'),
    ],
  },
  {
    id: 'agents',
    label: 'AI agents',
    tiles: [
      T('agent', 'ui-bot.svg', 40, 40, 'LLM agents with tool calls'),
      T('copilot', 'github-copilot.svg', 40, 33, 'GitHub Copilot'),
      T('replit', 'replit-icon.svg', 33, 40, 'Replit Agent'),
    ],
  },
];

/** paths between tools: [from, to, kind]; "request" edges carry a request one way and the answer back */
export type EdgeKind = 'request' | 'agent';
export const EDGES: [string, string, EdgeKind][] = [
  ['react', 'nginx', 'request'],
  ['ios', 'nginx', 'request'],
  ['android', 'nginx', 'request'],
  ['nginx', 'laravel', 'request'],
  ['nginx', 'nodejs', 'request'],
  ['pm2', 'nodejs', 'request'],
  ['express', 'socketio', 'request'],
  ['laravel', 'stripe', 'request'],
  ['laravel', 'mysql', 'request'],
  ['nodejs', 'mongodb', 'request'],
  ['laravel', 'awss3', 'request'],
  ['socketio', 'mongodb', 'request'],
  ['agent', 'laravel', 'agent'],
  ['agent', 'mysql', 'agent'],
  ['replit', 'nodejs', 'agent'],
];

/* panel and tile sizes, in scene units */
export const PANEL = { w: 3.1, h: 2.05, r: 0.16 };
export const AGENT_SCALE = 0.82;
export const TILE = { size: 0.58, depth: 0.14, icon: 0.34 };
const GAP_ROW = 3.0;
const GAP_COLUMN = 1.32;

export interface PanelPlacement {
  layer: LayerDef;
  index: number;
  position: Vec3;
  /** the panel's axes: u across, v up its face, w its normal (towards the camera's side) */
  u: Vec3;
  v: Vec3;
  w: Vec3;
  scale: number;
}

export interface TilePlacement {
  tile: TileDef;
  layer: LayerId;
  panel: PanelPlacement;
  /** the tile's centre, in the stack's space */
  position: Vec3;
}

export interface CameraSetup {
  /** direction from the target to the camera (unit) */
  dir: Vec3;
  target: Vec3;
  fov: number;
}

export interface StackLayout {
  kind: LayoutKind;
  panels: PanelPlacement[];
  tiles: TilePlacement[];
  camera: CameraSetup;
}

const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: Vec3, k: number): Vec3 => [a[0] * k, a[1] * k, a[2] * k];
const norm = (a: Vec3): Vec3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

/** the tile slots on a panel (u, v in panel units, from its centre), for 2 or 3 tiles */
function slots(n: number): [number, number][] {
  const v = -0.16;
  if (n === 1) return [[0, v]];
  if (n === 2)
    return [
      [-0.52, v],
      [0.52, v],
    ];
  return [
    [-0.9, v],
    [0, v],
    [0.9, v],
  ];
}

/** a point on a panel's face, in stack space; `out` lifts it off the face along the normal */
export function onPanel(p: PanelPlacement, u: number, v: number, out = 0): Vec3 {
  return add(add(add(p.position, mul(p.u, u * p.scale)), mul(p.v, v * p.scale)), mul(p.w, out));
}

export function buildLayout(kind: LayoutKind): StackLayout {
  const stack = LAYERS.filter((l) => l.id !== 'agents');
  const agents = LAYERS.find((l) => l.id === 'agents')!;
  const panels: PanelPlacement[] = [];

  if (kind === 'row') {
    // panels stand in the YZ plane facing -X, in a row along +X (request order left to right on screen)
    const u: Vec3 = [0, 0, 1];
    const v: Vec3 = [0, 1, 0];
    const w: Vec3 = [-1, 0, 0];
    stack.forEach((layer, i) =>
      panels.push({ layer, index: i, position: [(i - 2) * GAP_ROW, -0.35, 0], u, v, w, scale: 1 }),
    );
    panels.push({ layer: agents, index: 5, position: [1.5, 1.8, -1.7], u, v, w, scale: AGENT_SCALE });
  } else {
    // panels lie in the XZ plane facing up, stacked downwards
    const u: Vec3 = [1, 0, 0];
    const v: Vec3 = [0, 0, -1];
    const w: Vec3 = [0, 1, 0];
    stack.forEach((layer, i) =>
      panels.push({ layer, index: i, position: [-0.45, (2 - i) * GAP_COLUMN, 0], u, v, w, scale: 1 }),
    );
    panels.push({ layer: agents, index: 5, position: [2.2, 0.15, -1.6], u, v, w, scale: AGENT_SCALE });
  }

  const tiles: TilePlacement[] = [];
  for (const panel of panels) {
    const s = slots(panel.layer.tiles.length);
    panel.layer.tiles.forEach((tile, k) => {
      tiles.push({ tile, layer: panel.layer.id, panel, position: onPanel(panel, s[k][0], s[k][1], 0) });
    });
  }

  const camera: CameraSetup =
    kind === 'row'
      ? // from the left front, a little above: the panels' faces at about 55 degrees
        { dir: norm([-0.6, 0.2, 0.78]), target: [0.35, 0.2, 0], fov: 26 }
      : { dir: norm([0.12, 0.62, 0.78]), target: [0.35, 0, 0], fov: 30 };

  return { kind, panels, tiles, camera };
}

export function tileById(layout: StackLayout, id: string): TilePlacement {
  const t = layout.tiles.find((x) => x.tile.id === id);
  if (!t) throw new Error(`graph: no tile "${id}"`);
  return t;
}

export interface EdgePath {
  from: TilePlacement;
  to: TilePlacement;
  kind: EdgeKind;
  /** quadratic Bezier: start, control, end */
  a: Vec3;
  c: Vec3;
  b: Vec3;
}

/** each edge as a gentle curve between tile centres; agent edges arc out of their panel */
export function edgePaths(layout: StackLayout): EdgePath[] {
  return EDGES.map(([f, t, kind]) => {
    const from = tileById(layout, f);
    const to = tileById(layout, t);
    const a = from.position;
    const b = to.position;
    const mid = mul(add(a, b), 0.5);
    const lift: Vec3 =
      kind === 'agent'
        ? layout.kind === 'row'
          ? [0, 0.9, 0.6]
          : [0.6, 0.5, 0.3]
        : // request edges bow slightly towards the camera's side of the panels
          mul(from.panel.w, 0.28);
    return { from, to, kind, a, b, c: add(mid, lift) };
  });
}

export function bezier(a: Vec3, c: Vec3, b: Vec3, t: number): Vec3 {
  const s = 1 - t;
  return [
    s * s * a[0] + 2 * s * t * c[0] + t * t * b[0],
    s * s * a[1] + 2 * s * t * c[1] + t * t * b[1],
    s * s * a[2] + 2 * s * t * c[2] + t * t * b[2],
  ];
}

/** a stable 32-bit hash of the graph, stored with the posters so a stale poster fails a test */
export function graphHash(): string {
  const text = JSON.stringify({ LAYERS, EDGES, PANEL, TILE, GAP_ROW, GAP_COLUMN, AGENT_SCALE });
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

/** the tool ids each project's cover lights (the rest of the stack dims) */
export const COVER_FOCUS: Record<string, string[]> = {
  'enterprise-backends': ['laravel', 'nodejs', 'socketio', 'stripe', 'mysql', 'mongodb', 'awss3'],
  'full-stack-delivery': ['react', 'ios', 'android', 'nginx', 'ubuntu', 'pm2', 'laravel', 'nodejs', 'express'],
};

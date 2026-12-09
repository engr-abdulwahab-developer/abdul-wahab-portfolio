import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace } from 'three';
import { LAYERS, type LayerId } from './graph';

/*
  One texture for every picture in the scene: the real product marks (drawn from the same SVG files the page
  uses) in 128px cells, and the panels' names in Geist below them. One texture, so the icons and the names
  are one draw call each.
*/
export interface Rect {
  u0: number;
  v0: number;
  u1: number;
  v1: number;
  /** width over height of what is drawn in the rect */
  aspect: number;
}

export interface Atlas {
  texture: CanvasTexture;
  icons: Map<string, Rect>;
  labels: Map<LayerId, Rect>;
}

const SIZE = 1024;
const CELL = 128;
const LABEL_W = 512;
const LABEL_H = 88;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`atlas: ${src} did not load`));
    img.src = src;
  });
}

export async function buildAtlas(iconBase = '/assets/icons/'): Promise<Atlas> {
  const canvas = document.createElement('canvas');
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext('2d')!;
  const icons = new Map<string, Rect>();
  const labels = new Map<LayerId, Rect>();

  const tiles = LAYERS.flatMap((l) => l.tiles);
  const images = await Promise.all(tiles.map((t) => loadImage(iconBase + t.icon)));
  tiles.forEach((t, i) => {
    const col = i % (SIZE / CELL);
    const row = Math.floor(i / (SIZE / CELL));
    const x = col * CELL;
    const y = row * CELL;
    // the mark fitted into the cell's middle: 92px on its long side, a wordmark at most 112px wide
    const aspect = t.w / t.h;
    let dw = aspect >= 1 ? 92 : 92 * aspect;
    let dh = aspect >= 1 ? 92 / aspect : 92;
    if (aspect > 2) {
      dw = 112;
      dh = 112 / aspect;
    }
    ctx.drawImage(images[i], x + (CELL - dw) / 2, y + (CELL - dh) / 2, dw, dh);
    icons.set(t.id, { u0: x / SIZE, v0: 1 - (y + CELL) / SIZE, u1: (x + CELL) / SIZE, v1: 1 - y / SIZE, aspect: 1 });
  });

  try {
    await document.fonts.load('500 52px Geist');
  } catch {
    /* the system face stands in */
  }
  ctx.font = '500 52px Geist, system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textBaseline = 'middle';
  LAYERS.forEach((layer, i) => {
    const x = (i % 2) * LABEL_W;
    const y = SIZE / 2 + Math.floor(i / 2) * LABEL_H;
    const text = layer.label;
    const width = Math.min(LABEL_W - 16, ctx.measureText(text).width);
    ctx.fillText(text, x + 8, y + LABEL_H / 2, LABEL_W - 16);
    const w = width + 16;
    labels.set(layer.id, {
      u0: x / SIZE,
      v0: 1 - (y + LABEL_H) / SIZE,
      u1: (x + w) / SIZE,
      v1: 1 - y / SIZE,
      aspect: w / LABEL_H,
    });
  });

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.needsUpdate = true;
  return { texture, icons, labels };
}

/*
  Who gets the live 3D stack. Everyone else keeps the poster, the same picture standing still:
  - a mouse or a trackpad (hover and a fine pointer): the scene answers the pointer, and a phone or a
    tablet would spend its battery on it;
  - no reduced-motion setting and no Data Saver;
  - a laptop-sized screen (1024px or wider), where the stage is wide;
  - 4 GB of memory or more, where the browser says;
  - a WebGL2 context the browser will make without a major performance caveat, drawn by a graphics card: a
    blocklisted GPU refuses the context, and a software renderer (SwiftShader, llvmpipe, the Microsoft Basic
    Render Driver of a virtual machine) would draw the scene on the processor at a few frames a second.
  The same rules hold for every visitor: nothing here looks at who or what is visiting.
*/
interface NavigatorHints {
  connection?: { saveData?: boolean };
  deviceMemory?: number;
}

export function canRunLiveScene(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  const matches = (q: string) => window.matchMedia(q).matches;
  if (!matches('(hover: hover) and (pointer: fine)')) return false;
  if (matches('(prefers-reduced-motion: reduce)')) return false;
  if (!matches('(min-width: 1024px)')) return false;
  const hints = navigator as Navigator & NavigatorHints;
  if (hints.connection?.saveData) return false;
  if (typeof hints.deviceMemory === 'number' && hints.deviceMemory < 4) return false;
  return hasHardwareWebGL2();
}

const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|basic render/i;

/** True when the renderer string names a CPU rasteriser rather than a graphics card. */
export function isSoftwareRenderer(renderer: string): boolean {
  return SOFTWARE_RENDERER.test(renderer);
}

function hasHardwareWebGL2(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    // Browsers that hide the unmasked string still name a software renderer in RENDERER.
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return !isSoftwareRenderer(renderer);
  } catch {
    return false;
  }
}

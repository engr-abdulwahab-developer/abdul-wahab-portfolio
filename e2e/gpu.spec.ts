import { expect, test } from '@playwright/test';
import { hydrated, watchErrors } from './helpers';

/*
  The live 3D stack, in a windowed Chrome on the machine's graphics card (npm run e2e:gpu). A machine
  whose card the browser refuses, or a software renderer, keeps the poster: the test says so and skips.
*/
test.use({ viewport: { width: 1440, height: 900 } });

test('the live stack crossfades over the poster and pauses', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');
  await hydrated(page);
  const renderer = await page.evaluate(() => {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    if (!gl) return '';
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    return String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  });
  test.skip(
    !renderer || /swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer),
    `no hardware WebGL2 here (${renderer || 'none'})`,
  );

  const live = page.locator('.stack-live');
  await expect(live).toHaveClass(/is-ready/, { timeout: 20_000 });
  await expect(live.locator('canvas')).toHaveCount(1);
  await expect(page.locator('.hero picture')).toHaveClass(/is-under/);

  const pause = page.locator('.stack-pause');
  await expect(pause).toHaveAttribute('aria-label', 'Pause animation');
  await pause.click();
  await expect(pause).toHaveAttribute('aria-label', 'Play animation');
  await pause.click();
  await expect(pause).toHaveAttribute('aria-label', 'Pause animation');

  // the stack answers the pointer without capturing the wheel: the page still scrolls
  await page.mouse.move(900, 400);
  await page.mouse.wheel(0, 600);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(300);
  expect(errors).toEqual([]);
});

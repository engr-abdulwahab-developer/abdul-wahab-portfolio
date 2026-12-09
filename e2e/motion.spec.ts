import { expect, test } from '@playwright/test';
import { hydrated, watchErrors } from './helpers';

/*
  The still paths: reduced motion, a browser without WebGL, a phone. Each keeps the poster and the finished
  pictures. And the kit's moments: React never rewrites the DOM they have taken over.
*/

test.describe('reduced motion', () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });

  test('keeps the poster, the whole statement and the finished agent run', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/');
    await hydrated(page);
    await expect(page.locator('.hero picture img')).toBeVisible();
    await expect(page.locator('.stack-live')).toHaveCount(0);
    await expect(page.locator('.stack-pause')).toHaveCount(0);
    // the hero stands without an entrance
    await expect(page.locator('h1')).toHaveCSS('opacity', '1');
    // the statement is in ink at once, every word, and read once from its screen-reader copy
    await page.locator('#approach').scrollIntoViewIfNeeded();
    await expect(page.locator('#approach')).toHaveClass(/is-done/);
    const off = await page.locator('#approach .mo-w:not(.is-on)').count();
    expect(off).toBe(0);
    await expect(page.locator('#approach .mo-wh__text')).toHaveAttribute('aria-hidden', 'true');
    await expect(page.locator('#approach .approach__statement .sr-only')).toHaveText(/force multiplier/);
    // the agent run shows its result without running
    await page.locator('#agentic-ai').scrollIntoViewIfNeeded();
    await expect(page.locator('.agent-run__result')).toBeVisible();
    expect(errors).toEqual([]);
  });
});

test.describe('no WebGL', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('a browser that refuses every WebGL context keeps the poster and throws nothing', async ({ page }) => {
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
        if (/webgl/i.test(type)) return null;
        return (get as (...a: unknown[]) => RenderingContext | null).call(this, type, ...rest);
      } as typeof HTMLCanvasElement.prototype.getContext;
    });
    const errors = watchErrors(page);
    await page.goto('/');
    await hydrated(page);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('.hero picture img')).toBeVisible();
    await expect(page.locator('.stack-live')).toHaveCount(0);
    const natural = await page.locator('.hero picture img').evaluate((img: HTMLImageElement) => img.naturalWidth);
    expect(natural).toBeGreaterThan(0);
    expect(errors).toEqual([]);
  });
});

test.describe('a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('gets the poster, never the live scene', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/');
    await hydrated(page);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('.hero picture img')).toBeVisible();
    await expect(page.locator('.stack-live')).toHaveCount(0);
    expect(errors).toEqual([]);
  });
});

test.describe('the kit moments', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('keep their nodes through a career tab, the menu and a resize', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/');
    await hydrated(page);
    // the moments mount after hydration; walk to each so both run
    await page.locator('#approach').scrollIntoViewIfNeeded();
    await expect(page.locator('#approach')).toHaveClass(/mo-wh/);
    await page.locator('#devops').scrollIntoViewIfNeeded();
    await expect(page.locator('#devops')).toHaveClass(/mo-lc/);

    const before = await page.evaluate(() => {
      const w = window as unknown as { __kept: Element[] };
      w.__kept = [
        ...document.querySelectorAll('#approach .mo-w'),
        ...document.querySelectorAll('#devops .mo-lc__stage, #devops .mo-lc__line, #devops .mo-lc__cover'),
      ];
      return w.__kept.length;
    });
    expect(before).toBeGreaterThan(10);

    // React state changes elsewhere on the page
    const tabs = page.getByRole('tablist', { name: 'Roles, newest first' }).getByRole('tab');
    if ((await tabs.count()) > 1) await tabs.nth(1).click();
    await page.setViewportSize({ width: 900, height: 900 });
    await page.locator('.nav__toggle').click();
    await expect(page.locator('.nav__toggle')).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.locator('#approach').scrollIntoViewIfNeeded();

    const after = await page.evaluate(() => {
      const kept = (window as unknown as { __kept: Element[] }).__kept;
      return { connected: kept.filter((el) => el.isConnected).length, total: kept.length };
    });
    expect(after.connected).toBe(after.total);
    await expect(page.locator('#approach')).toHaveClass(/mo-wh/);
    expect(errors).toEqual([]);
  });
});

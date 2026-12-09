import { expect, test } from '@playwright/test';
import { ROUTES, hydrated } from './helpers';

/*
  No route scrolls sideways at any width from a 1920 monitor down to a 320 phone. The page is walked to
  its foot first, so anything a moment or a diagram adds on the way is counted too.
*/
const WIDTHS = [1920, 1440, 1024, 820, 768, 390, 360, 320];

for (const width of WIDTHS) {
  test.describe(`no sideways scroll at ${width}`, () => {
    test.use({ viewport: { width, height: width >= 1024 ? 900 : width >= 768 ? 1024 : 800 } });
    for (const route of ROUTES) {
      test(route, async ({ page }) => {
        await page.goto(route);
        await hydrated(page);
        await page.evaluate(async () => {
          const step = Math.round(innerHeight * 0.8);
          for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
            window.scrollTo(0, y);
            await new Promise((r) => requestAnimationFrame(() => r(null)));
          }
        });
        const over = await page.evaluate(() => {
          const doc = document.documentElement;
          const wide = [...document.querySelectorAll('body *')]
            .filter((el) => {
              const r = el.getBoundingClientRect();
              return r.width > 0 && r.right > doc.clientWidth + 1 && getComputedStyle(el).position !== 'fixed';
            })
            .filter((el) => !el.closest('[aria-hidden="true"], .sr-only'))
            .slice(0, 5)
            .map(
              (el) =>
                `${el.tagName.toLowerCase()}.${[...el.classList].join('.')} right ${Math.round(el.getBoundingClientRect().right)}`,
            );
          return { scroll: doc.scrollWidth, client: doc.clientWidth, wide };
        });
        expect(over.scroll, `scrollWidth ${over.scroll} > ${over.client}: ${over.wide.join(', ')}`).toBeLessThanOrEqual(
          over.client,
        );
        // the fixed bar adds nothing to scrollWidth, so its items are measured on their own: none is cut at the edge
        const cut = await page.evaluate(() => {
          const W = document.documentElement.clientWidth;
          return [...document.querySelectorAll('header.nav .nav__bar > *')]
            .map((el) => ({ el, r: el.getBoundingClientRect() }))
            .filter(({ r }) => r.width > 1 && (r.right > W + 0.5 || r.left < -0.5))
            .map(({ el, r }) => `${el.className} ${Math.round(r.left)}-${Math.round(r.right)}`);
        });
        expect(cut, `nav items past the edge: ${cut.join(', ')}`).toEqual([]);
      });
    }
  });
}

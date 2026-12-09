import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { ROUTES, hydrated } from './helpers';

/*
  axe on every prerendered route, at a desktop and a phone width. Serious and critical findings fail the
  run; minor and moderate ones are printed so they stay visible.
*/
for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  test.describe(`axe at ${viewport.width}`, () => {
    test.use({ viewport });
    for (const route of ROUTES) {
      test(route, async ({ page }) => {
        await page.goto(route);
        await hydrated(page);
        // the kit's moments and diagrams mount on idle; scan the page they leave
        await page.waitForLoadState('networkidle');
        const result = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        const minor = result.violations.filter((v) => v.impact === 'minor' || v.impact === 'moderate');
        for (const v of minor) console.log(`${route} @${viewport.width} ${v.impact}: ${v.id} (${v.nodes.length})`);
        const blocking = result.violations
          .filter((v) => v.impact === 'serious' || v.impact === 'critical')
          .map((v) => `${v.impact} ${v.id}: ${v.help}\n  ${v.nodes.map((n) => n.target.join(' ')).join('\n  ')}`);
        expect(blocking, blocking.join('\n')).toEqual([]);
      });
    }
  });
}

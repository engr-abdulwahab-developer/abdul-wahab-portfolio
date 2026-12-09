import { expect, test } from '@playwright/test';
import { hydrated, watchErrors } from './helpers';

test.use({ viewport: { width: 1440, height: 900 } });

test('the home page renders and hydrates without an error', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/');
  await hydrated(page);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toHaveText('Full-stack web & mobile app developer');
  await expect(page).toHaveTitle(/Abdul Wahab/);
  // walk the page once, so every lazy part, moment and loop starts
  for (let y = 0; y < 12000; y += 600) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test('the nav words open their sections and mark the one on screen', async ({ page }) => {
  await page.goto('/');
  await hydrated(page);
  const nav = page.getByRole('navigation', { name: 'Main' });
  for (const [word, id] of [
    ['Experience', 'experience'],
    ['Projects', 'projects'],
    ['Services', 'services'],
  ] as const) {
    await nav.getByRole('link', { name: word, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect(page.locator(`#${id}`)).toBeInViewport();
    await expect(nav.getByRole('link', { name: word, exact: true })).toHaveAttribute('aria-current', 'true');
  }
});

test('the skip link is the first Tab stop and moves to the content', async ({ page }) => {
  await page.goto('/');
  await hydrated(page);
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#top$/);
});

test('the footer shows the current year', async ({ page }) => {
  await page.goto('/');
  await hydrated(page);
  await expect(page.locator('footer')).toContainText(String(new Date().getFullYear()));
});

test('every link goes somewhere real', async ({ page, request }) => {
  await page.goto('/');
  await hydrated(page);
  const links = await page.locator('a[href]').evaluateAll((as) =>
    as.map((a) => ({
      href: a.getAttribute('href') ?? '',
      rel: a.getAttribute('rel') ?? '',
      text: (a.textContent ?? '').trim(),
    })),
  );
  expect(links.length).toBeGreaterThan(10);
  for (const l of links) {
    expect(l.href, `"${l.text}" has an empty href`).not.toBe('');
    expect(l.href, `"${l.text}" is a dead # link`).not.toBe('#');
    if (l.href.startsWith('#')) {
      await expect(page.locator(l.href), `"${l.text}" points at a missing ${l.href}`).toHaveCount(1);
    } else if (l.href.startsWith('/')) {
      const res = await request.get(l.href.split('#')[0]);
      expect(res.status(), `"${l.text}" (${l.href})`).toBe(200);
    } else if (/^https?:/.test(l.href)) {
      expect(l.rel, `"${l.text}" (${l.href}) opens without rel="noopener"`).toContain('noopener');
    } else {
      expect(l.href, `"${l.text}"`).toMatch(/^mailto:/);
    }
  }
});

test('every product mark draws from the sprite and paints', async ({ page }) => {
  await page.goto('/');
  await hydrated(page);
  await page.locator('#stack').scrollIntoViewIfNeeded();
  const marks = await page.evaluate(() =>
    [...document.querySelectorAll('svg.ic > use')].map((u) => {
      const href = u.getAttribute('href') ?? '';
      const svg = u.parentElement as unknown as SVGSVGElement;
      const shown = svg.getClientRects().length > 0;
      const box = shown ? (u as SVGUseElement).getBBox() : null;
      return {
        href,
        symbol: !!document.querySelector(`symbol${href}`),
        shown,
        drawn: !box || (box.width > 0 && box.height > 0),
      };
    }),
  );
  expect(marks.length).toBeGreaterThan(40);
  for (const m of marks) {
    expect(m.symbol, `${m.href} has no symbol in the sprite`).toBe(true);
    expect(m.drawn, `${m.href} draws nothing`).toBe(true);
  }
  expect(marks.filter((m) => m.shown).length).toBeGreaterThan(30);
  // the sprite is hidden by size, never display: none (gradients would stop painting)
  await expect(page.locator('svg.ic-sprite')).toHaveCount(1);
  await expect(page.locator('svg.ic-sprite')).not.toHaveCSS('display', 'none');
});

test('a career role opens its details with the mouse and the arrow keys', async ({ page }) => {
  await page.goto('/#experience');
  await hydrated(page);
  const tabs = page.getByRole('tablist', { name: 'Roles, newest first' }).getByRole('tab');
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
  await tabs.nth(1).click();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  const panel = page.locator(`#${await tabs.nth(1).getAttribute('aria-controls')}`);
  await expect(panel).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await expect(tabs.nth(2)).toBeFocused();
  await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true');
});

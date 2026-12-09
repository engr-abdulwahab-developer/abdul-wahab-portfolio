import { expect, test } from '@playwright/test';
import { hydrated } from './helpers';

test.use({ viewport: { width: 390, height: 844 } });

test('the menu opens as a sheet, keeps focus inside, and Escape closes it', async ({ page }) => {
  await page.goto('/');
  await hydrated(page);
  const toggle = page.locator('.nav__toggle');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('header.nav')).toHaveClass(/is-open/);
  const nav = page.getByRole('navigation', { name: 'Main' });
  await expect(nav.getByRole('link', { name: 'Experience', exact: true })).toBeVisible();

  // Tab twenty times: focus never leaves the header while the sheet is open
  for (let i = 0; i < 20; i++) {
    await page.keyboard.press('Tab');
    const inHeader = await page.evaluate(() => !!document.activeElement?.closest('header.nav'));
    expect(inHeader, `Tab ${i + 1} left the open menu`).toBe(true);
  }

  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toBeFocused();
});

test('a word in the menu closes it and goes to its section', async ({ page }) => {
  await page.goto('/');
  await hydrated(page);
  await page.locator('.nav__toggle').click();
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Services', exact: true }).click();
  await expect(page.locator('.nav__toggle')).toHaveAttribute('aria-expanded', 'false');
  await expect(page).toHaveURL(/#services$/);
  await expect(page.locator('#services')).toBeInViewport();
});

import { expect, test } from '@playwright/test';
import { hydrated } from './helpers';

test.use({ viewport: { width: 1440, height: 900 } });

const count = (page: import('@playwright/test').Page) => page.locator('.filters__count');
const cards = (page: import('@playwright/test').Page) => page.locator('.projects-grid > li');

test('the type switch filters the list and keeps the filter in the address', async ({ page }) => {
  await page.goto('/projects/');
  await hydrated(page);
  await expect(count(page)).toHaveText('2 projects');
  await expect(cards(page)).toHaveCount(2);

  await page.getByRole('button', { name: 'Mobile apps' }).click();
  await expect(page).toHaveURL(/\/projects\/\?type=mobile$/);
  await expect(page.getByRole('button', { name: 'Mobile apps' })).toHaveAttribute('aria-pressed', 'true');
  await expect(count(page)).toHaveText('1 project');
  await expect(cards(page)).toHaveCount(1);

  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(page).toHaveURL(/\/projects\/$/);
  await expect(count(page)).toHaveText('2 projects');
});

test('a filtered address opens filtered', async ({ page }) => {
  await page.goto('/projects/?type=mobile');
  await hydrated(page);
  await expect(page.getByRole('button', { name: 'Mobile apps' })).toHaveAttribute('aria-pressed', 'true');
  await expect(count(page)).toHaveText('1 project');
});

test('a tool chip toggles and joins the address', async ({ page }) => {
  await page.goto('/projects/');
  await hydrated(page);
  const group = page.getByRole('group', { name: /tool/i });
  const chip = group.getByRole('button').first();
  await chip.click();
  await expect(chip).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL(/[?&]tools=/);
  await chip.click();
  await expect(chip).toHaveAttribute('aria-pressed', 'false');
  await expect(page).toHaveURL(/\/projects\/$/);
});

test('filters that match nothing say so and clear', async ({ page }) => {
  await page.goto('/projects/?type=mobile&category=Enterprise%20platforms');
  await hydrated(page);
  await expect(page.getByText('No project matches these filters.')).toBeVisible();
  await expect(count(page)).toHaveText('0 projects');
  await page.locator('.projects-empty').getByRole('button', { name: 'Clear filters' }).click();
  await expect(count(page)).toHaveText('2 projects');
});

test('a project card opens its case study', async ({ page }) => {
  await page.goto('/projects/');
  await hydrated(page);
  const link = cards(page).first().locator('a').first();
  const href = await link.getAttribute('href');
  expect(href).toMatch(/^\/projects\/[a-z0-9-]+\/$/);
  await link.click();
  await expect(page).toHaveURL(new RegExp(`${href}$`));
  await expect(page.locator('h1')).toHaveCount(1);
});

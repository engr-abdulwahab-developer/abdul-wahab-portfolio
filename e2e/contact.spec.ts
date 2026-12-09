import { expect, test } from '@playwright/test';
import { hydrated } from './helpers';

test.use({ viewport: { width: 1440, height: 900 } });

test('an empty form names every missing field and focuses the first', async ({ page }) => {
  await page.goto('/#contact');
  await hydrated(page);
  const form = page.locator('form.contact-form');
  await form.getByRole('button', { name: 'Contact me' }).click();
  await expect(page.locator('#f-name')).toBeFocused();
  for (const id of ['f-name', 'f-email', 'f-projectType', 'f-message']) {
    const field = page.locator(`#${id}`);
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    const described = await field.getAttribute('aria-describedby');
    expect(described, `#${id} has no aria-describedby`).toBeTruthy();
    await expect(page.locator(`#${described}`)).not.toBeEmpty();
  }
  await expect(page.getByText('Write your name.')).toBeVisible();
});

test('a filled form with no provider hands the message to the email app, never claiming it was sent', async ({
  page,
}) => {
  await page.goto('/#contact');
  await hydrated(page);
  await page.locator('#f-name').fill('Test Person');
  await page.locator('#f-email').fill('test@example.com');
  await page.locator('#f-projectType').selectOption({ index: 1 });
  await page.locator('#f-message').fill('A web app with a Laravel API and a React front end.');
  const navigated = page.waitForEvent('framenavigated', { timeout: 3000 }).catch(() => null);
  await page.locator('form.contact-form').getByRole('button', { name: 'Contact me' }).click();
  await navigated;
  const status = page.locator('form.contact-form [role="status"]');
  await expect(status).toContainText('Your email app opens with the message filled in');
  await expect(status).not.toContainText('in my inbox');
  for (const id of ['f-name', 'f-email', 'f-message'])
    await expect(page.locator(`#${id}`)).not.toHaveAttribute('aria-invalid', 'true');
});

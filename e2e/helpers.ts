import type { Page } from '@playwright/test';

/** every route the build prerenders */
export const ROUTES = [
  '/',
  '/projects/',
  '/projects/enterprise-backends/',
  '/projects/full-stack-delivery/',
  '/privacy/',
  '/404.html',
];

/** collects page errors and console errors from the moment it is called */
export function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`);
  });
  return errors;
}

/** the page has hydrated: React has attached its listeners to the root (the nav button answers) */
export async function hydrated(page: Page) {
  await page.waitForFunction(() => {
    const root = document.getElementById('root');
    return !!root && Object.keys(root).some((k) => k.startsWith('__reactContainer'));
  });
}

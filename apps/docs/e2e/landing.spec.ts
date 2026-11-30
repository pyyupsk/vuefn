import { expect, test } from '@playwright/test';
import type { Response } from '@playwright/test';

test('serves the landing page as prerendered HTML', async ({ request }) => {
  const response = await request.get('/');
  expect(response.status()).toBe(200);
  const html = await response.text();
  expect(html).toContain('One .vue file');
  expect(html).toContain('data-where="worker"');
});

test('ships no highlighter to the browser', async ({ page }) => {
  const responses: Response[] = [];
  page.on('response', (response) => {
    if (response.request().resourceType() === 'script') {
      responses.push(response);
    }
  });
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: 'Read the docs' }).click();
  await page.waitForLoadState('networkidle');
  const scripts = await Promise.all(responses.map((response) => response.text()));
  expect(scripts.length).toBeGreaterThan(0);
  // a grammar scope name, which survives minification
  expect(scripts.filter((code) => code.includes('source.vue'))).toEqual([]);
});

test('starts no animation when the page loads', async ({ page }) => {
  await page.addInitScript(() => {
    const starts: string[] = [];
    Object.assign(window, { starts });
    addEventListener(
      'animationstart',
      (event: AnimationEvent) => starts.push(event.animationName),
      true,
    );
  });
  await page.goto('/', { waitUntil: 'networkidle' });
  expect(await page.evaluate(() => (window as unknown as { starts: string[] }).starts)).toEqual([]);
});

test('says where a line of the hero file runs', async ({ page }) => {
  await page.goto('/');
  const readout = page.locator('figcaption [aria-live]');
  await expect(readout).toHaveText('Point at or tap a line to see where it runs.');
  await page.getByRole('tabpanel').locator('[data-where="worker"]').first().hover();
  await expect(readout).toContainText('run only on the Worker');
  await page.getByRole('tab', { name: '.vuefn/routes/posts/$id.ts' }).click();
  await expect(page.getByRole('tabpanel')).toContainText('createFileRoute("/posts/$id")');
  await page.getByRole('tab', { name: '.vuefn/routes/posts/$id.ts' }).press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'In the browser' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(page.getByRole('tab', { name: 'In the browser' })).toBeFocused();
});

test('shows every template with its files and command', async ({ page }) => {
  await page.goto('/');
  await Promise.all(
    ['minimal', 'tailwind', 'd1'].map((name) =>
      expect(page.getByText(`npm create vuefn@latest -- --template ${name}`)).toBeVisible(),
    ),
  );
  await expect(page.getByRole('list', { name: 'Files in the d1 template' })).toContainText(
    'migrations/0001_init.sql',
  );
});

test('copies the create command', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await page.getByRole('button', { name: /npm create vuefn@latest/ }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('npm create vuefn@latest');
  await expect(page.getByText('Copied')).toBeVisible();
});

test('hydrates without console errors on a phone', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors: string[] = [];
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.mouse.wheel(0, 4000);
  await expect(page.getByRole('heading', { name: 'The whole API' })).toBeVisible();
  expect(errors).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('shows every command in the chosen package manager', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const pnpm = page.getByRole('button', { name: 'pnpm', exact: true });
  await page
    .locator('section', { has: page.getByRole('heading', { name: 'Start from a template' }) })
    .getByRole('button', { name: 'pnpm', exact: true })
    .click();
  await expect(page.getByText('pnpm create vuefn --template minimal')).toBeVisible();
  await expect(page.locator('pre', { hasText: '$ pnpm create vuefn' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Copy pnpm create vuefn' })).toBeVisible();
  await page.reload({ waitUntil: 'networkidle' });
  await expect(pnpm).toHaveCount(3);
  await Promise.all(
    (await pnpm.all()).map((button) => expect(button).toHaveAttribute('aria-pressed', 'true')),
  );
  await page.goto('/docs/quick-start');
  await expect(page.locator('[data-pm="pnpm"]').first()).toHaveAttribute('aria-pressed', 'true');
});

import { expect, test } from '@playwright/test';

import { SITE_URL } from '#content/site.ts';

test('serves a docs page as prerendered HTML', async ({ request }) => {
  const response = await request.get('/docs/quick-start');
  expect(response.status()).toBe(200);
  const html = await response.text();
  expect(html).toContain('<title>Quick start · vuefn</title>');
  expect(html).toContain('class="shiki');
});

test('links every heading from On this page', async ({ page }) => {
  await page.goto('/docs/quick-start');
  const links = page.getByRole('navigation', { name: 'On this page' }).getByRole('link');
  const ids = await links.evaluateAll((all) => all.map((a) => a.getAttribute('href')?.slice(1)));
  expect(ids.length).toBeGreaterThan(0);
  const headings = await page
    .locator('main article :is(h2, h3)')
    .evaluateAll((all) => all.map((h) => h.id));
  expect(ids).toEqual(headings);
});

test('walks the docs with the sidebar and the pager', async ({ page }) => {
  await page.goto('/docs/introduction');
  const sidebar = page.getByRole('navigation', { name: 'Docs' }).last();
  await expect(sidebar.getByRole('link', { name: 'Introduction' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await page.getByRole('link', { name: 'Next Quick start' }).click();
  await expect(page).toHaveURL('/docs/quick-start');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Quick start');
  await expect(page).toHaveTitle('Quick start · vuefn');
  await expect(page.getByRole('link', { name: 'Previous Introduction' })).toBeVisible();
});

test('answers 404 for a page that does not exist', async ({ request }) => {
  expect((await request.get('/docs/missing')).status()).toBe(404);
});

test('opens the docs menu on a phone without errors', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') {
      errors.push(message.text());
    }
  });
  await page.goto('/docs/quick-start');
  await page.getByText('Menu').click();
  await expect(
    page
      .getByRole('navigation', { name: 'Docs' })
      .first()
      .getByRole('link', { name: 'Introduction' }),
  ).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
  expect(errors).toEqual([]);
  await context.close();
});

test('scrolls a wide table inside its box on a phone', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 375, height: 812 } });
  const page = await context.newPage();
  await page.goto('/docs/api');
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
  const wrap = page.locator('.table-wrap').first();
  expect(await wrap.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  await context.close();
});

test('keeps the sidebar and On this page still while the page scrolls', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto('/docs/api');
  const tops = () =>
    page.locator('aside > *').evaluateAll((all) => all.map((el) => el.getBoundingClientRect().top));
  const before = await tops();
  await page.mouse.wheel(0, 600);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  expect(await tops()).toEqual(before);
  await context.close();
});

test('sends /docs to the introduction', async ({ page }) => {
  await page.goto('/docs');
  await expect(page).toHaveURL('/docs/introduction');
});

test('shows a page for a path that does not exist', async ({ page }) => {
  const response = await page.goto('/no-such-page');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'This page does not exist' })).toBeVisible();
});

test('switches every command block to the chosen package manager', async ({ page }) => {
  await page.goto('/docs/quick-start');
  await page.getByRole('button', { name: 'pnpm' }).first().click();
  await expect(page.getByText('pnpm create vuefn my-app', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'pnpm' }).first()).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('finds a page with the search dialog', async ({ page }) => {
  await page.goto('/docs/introduction', { waitUntil: 'networkidle' });
  await page.keyboard.press('ControlOrMeta+k');
  const dialog = page.getByRole('dialog', { name: 'Search the docs' });
  await expect(dialog).toBeVisible();
  // an empty search shows only the input, without a divider or a results area under it
  const results = dialog.locator('[aria-live] > *');
  await expect(results).toHaveCount(0);
  await dialog.getByRole('searchbox').fill('validator');
  await expect(dialog.getByRole('link', { name: /Server functions/ })).toBeVisible();
  await dialog.getByRole('searchbox').fill('');
  await expect(results).toHaveCount(0);
});

test('moves between pages without a full reload', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.evaluate(() => Object.assign(window, { stayed: true }));
  await page.getByRole('link', { name: 'Read the docs' }).click();
  await expect(page).toHaveURL('/docs/introduction');
  await page
    .getByRole('navigation', { name: 'Docs' })
    .last()
    .getByRole('link', { name: 'API' })
    .click();
  await expect(page).toHaveURL('/docs/api');
  await page.locator('article').getByRole('link', { name: 'Vue plugins' }).click();
  await expect(page).toHaveURL('/docs/vue-plugins');
  expect(await page.evaluate(() => (window as unknown as { stayed?: boolean }).stayed)).toBe(true);
});

test('opens the page in Markdown or an AI chat from Copy page', async ({ page }) => {
  await page.goto('/docs/quick-start');
  const toggle = page.getByRole('button', { name: 'More ways to use this page' });

  await toggle.click();

  const menu = page.locator('#page-actions');
  const prompt = encodeURIComponent(
    `Read ${SITE_URL}/docs/quick-start.md so I can ask questions about it.`,
  );

  await expect(menu.getByRole('link', { name: /View as Markdown/ })).toHaveAttribute(
    'href',
    '/docs/quick-start.md',
  );
  await expect(menu.getByRole('link', { name: /Open in Claude/ })).toHaveAttribute(
    'href',
    `https://claude.ai/new?q=${prompt}`,
  );
  await expect(menu.getByRole('link', { name: /Open in Cursor/ })).toHaveAttribute(
    'href',
    `https://cursor.com/link/prompt?text=${prompt}`,
  );

  await page.keyboard.press('Escape');

  await expect(menu).toBeHidden();
  await expect(toggle).toBeFocused();
});

test('serves the files that crawlers and AI tools read', async ({ request }) => {
  const llms = await (await request.get('/llms.txt')).text();
  expect(llms).toContain(`- [Quick start](${SITE_URL}/docs/quick-start.md)`);
  const markdown = await request.get('/docs/quick-start.md');
  expect(markdown.status()).toBe(200);
  expect(await markdown.text()).toMatch(/^# Quick start\n\n> /);
  expect(await (await request.get('/llms-full.txt')).text()).toContain('# Server functions');
  expect(await (await request.get('/sitemap.xml')).text()).toContain(
    `<loc>${SITE_URL}/docs/api</loc>`,
  );
  expect(await (await request.get('/robots.txt')).text()).toContain(
    `Sitemap: ${SITE_URL}/sitemap.xml`,
  );
});

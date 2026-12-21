import { expect, test } from '@playwright/test';

test('dashboard opens and command palette finds new utilities', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /make room for/i })).toBeVisible();
  await page.keyboard.press('Control+k');
  await page.getByPlaceholder('Find a tool…').fill('JWT');
  await page.getByRole('button', { name: /JWT decoder/i }).click();
  await expect(page.getByRole('heading', { name: /JWT decoder/i })).toBeVisible();
});

test('HTML formatter returns formatted markup and clears input', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'All tools' }).first().click();
  await page.getByRole('button', { name: /HTML formatter/i }).click();
  await page.getByLabel('HTML INPUT').fill('<main><p>Hello</p></main>');
  await page.getByRole('button', { name: 'Format HTML' }).click();
  await expect(page.locator('#html-output')).toContainText('<main>');
  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  await expect(page.getByLabel('HTML INPUT')).toHaveValue('');
});

test('favorites and theme persist across reloads', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'All tools' }).first().click();
  await page.locator('[data-favorite="regex"]').click();
  await page.getByRole('button', { name: 'Toggle theme' }).click();
  await page.reload();
  await expect(page.locator('body')).toHaveClass(/light/);
  await page.getByRole('button', { name: 'Favorites' }).first().click();
  await expect(page.getByRole('heading', { name: /Regex tester/i })).toBeVisible();
});

test('JWT decoder explains that it does not verify signatures', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Control+k');
  await page.getByPlaceholder('Find a tool…').fill('JWT decoder');
  await page.getByRole('button', { name: /JWT decoder/i }).click();
  await page.getByLabel('JWT TOKEN').fill('eyJhbGciOiJub25lIn0.eyJzdWIiOiJkZXYifQ.sig');
  await page.getByRole('button', { name: 'Decode token' }).click();
  await expect(page.locator('#jwt-warning')).toContainText('have not been verified');
});

test('mobile viewport stays usable without horizontal page overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /make room for/i })).toBeVisible();
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
  }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport);
});

test('saved snippets remain available after navigation', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Snippets' }).click();
  await page.getByLabel('SNIPPET TITLE').fill('Fetch helper');
  await page.getByLabel('CONTENT').fill('fetch("/api")');
  await page.getByRole('button', { name: 'Save snippet' }).click();
  await expect(page.getByText('Fetch helper')).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Snippets' }).click();
  await expect(page.getByText('fetch("/api")')).toBeVisible();
});

async function openTool(page, name) {
  await page.locator('#search-trigger').click();
  await page.getByPlaceholder('Find a tool…').fill(name);
  await page.getByRole('button', { name: new RegExp(name, 'i') }).click();
  await expect(page.getByRole('heading', { name: new RegExp(name, 'i') })).toBeVisible();
}

test('all ten next utilities are discoverable in the command palette', async ({ page }) => {
  await page.goto('/');
  for (const name of [
    'SQL formatter',
    'Cron expression generator',
    'HTTP status explorer',
    'Markdown table generator',
    'SVG optimizer',
    'Chmod calculator',
    'Mock JSON generator',
    'Data URI generator',
    'Webhook payload viewer',
    'JSON Schema validator',
  ])
    await openTool(page, name);
});

test('SQL formatter, cron previews, and schema validation perform primary actions', async ({
  page,
}) => {
  await page.goto('/');
  await openTool(page, 'SQL formatter');
  await page.getByLabel('SQL INPUT').fill("select name, 'a  b' as label from users where id=4");
  await page.getByRole('button', { name: 'Format SQL' }).click();
  await expect(page.locator('#sql-output')).toContainText("'a  b'");
  await openTool(page, 'Cron expression generator');
  await page.getByLabel('Cron expression').fill('*/5 * * * *');
  await page.getByRole('button', { name: 'Validate and preview' }).click();
  await expect(page.locator('#cron-result')).toContainText('Valid five-field expression');
  await openTool(page, 'JSON Schema validator');
  await page.getByRole('button', { name: 'Validate JSON' }).click();
  await expect(page.locator('#schema-result')).toContainText('Valid');
});

test('SVG previews remove active content and Data URI conversion stays local', async ({ page }) => {
  const dialogs = [];
  page.on('dialog', async (dialog) => {
    dialogs.push(dialog.message());
    await dialog.dismiss();
  });
  await page.goto('/');
  await openTool(page, 'SVG optimizer');
  await page
    .getByLabel('SVG MARKUP')
    .fill(
      '<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><metadata>Editor information</metadata><!-- removable comment --><script>alert(2)</script><rect width="10" height="10" onclick="alert(3)"/><animate attributeName="href" to="https://example.invalid/x"/></svg>',
    );
  await page.getByRole('button', { name: 'Sanitize and optimize' }).click();
  await expect(page.locator('#svg-preview')).toBeVisible();
  await expect(page.locator('#svg-output')).not.toContainText('<script');
  await expect(page.locator('#svg-output')).not.toContainText('onload');
  await expect(page.locator('#svg-output')).not.toContainText('<animate');
  await expect(page.locator('#svg-output')).not.toContainText('Editor information');
  await expect(page.locator('#svg-output')).not.toContainText('removable comment');
  expect(dialogs).toEqual([]);
  await openTool(page, 'Data URI generator');
  await page.locator('#datauri-file').setInputFiles('e2e/fixtures/safe-preview.svg');
  await expect(page.locator('#datauri-output')).toHaveValue(/^data:image\/svg\+xml;base64,/);
  await expect(page.locator('#datauri-preview')).toBeVisible();
});

test('Markdown table, permissions, webhook and mock JSON stay functional', async ({ page }) => {
  await page.goto('/');
  await openTool(page, 'Markdown table generator');
  await page.getByLabel('Column 1 heading').fill('Name');
  await page.getByLabel('Row 1 column 1').fill('Avery');
  await expect(page.locator('#table-output')).toContainText('Avery');
  await page.getByRole('button', { name: 'Add row' }).click();
  await expect(page.getByLabel('Row 1 column 1')).toHaveValue('Avery');
  await openTool(page, 'Chmod calculator');
  await page.getByLabel('OCTAL PERMISSION').fill('755');
  await page.getByLabel('OCTAL PERMISSION').press('Tab');
  await expect(page.locator('#chmod-symbolic')).toHaveValue('rwxr-xr-x');
  await openTool(page, 'Webhook payload viewer');
  await page
    .getByLabel('PAYLOAD (LOCAL ONLY)')
    .fill('{"event":"build.ready","data":{"duration":4}}');
  await page.getByRole('button', { name: 'Inspect payload' }).click();
  await expect(page.locator('#webhook-meta')).toContainText('valid JSON');
  await openTool(page, 'Mock JSON generator');
  await page.getByRole('button', { name: 'Generate JSON' }).click();
  await expect(page.locator('#mock-output')).toContainText('@example.test');
  const firstSample = await page.locator('#mock-output').textContent();
  await page.getByLabel('SEED (OPTIONAL)').fill('47');
  await page.getByRole('button', { name: 'Generate JSON' }).click();
  const seededSample = await page.locator('#mock-output').textContent();
  await page.getByRole('button', { name: 'Generate JSON' }).click();
  await expect(page.locator('#mock-output')).toHaveText(seededSample);
  expect(firstSample).not.toBe('');
});

test('HTTP explorer filters codes by category and plain text query', async ({ page }) => {
  await page.goto('/');
  await openTool(page, 'HTTP status explorer');
  await page.getByLabel('Filter HTTP status category').selectOption('4xx');
  await page.getByPlaceholder('Search by code, phrase, or use…').fill('not found');
  await expect(page.locator('#http-results')).toContainText('404');
  await expect(page.locator('#http-results')).toContainText('Not Found');
  await expect(page.locator('#http-count')).toHaveText('1 STATUS CODES');
});

test('new utility layouts fit mobile and tablet viewports', async ({ page }) => {
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto('/');
    for (const name of [
      'SQL formatter',
      'Cron expression generator',
      'HTTP status explorer',
      'Markdown table generator',
      'SVG optimizer',
      'Chmod calculator',
      'Mock JSON generator',
      'Data URI generator',
      'Webhook payload viewer',
      'JSON Schema validator',
    ]) {
      await openTool(page, name);
      const width = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        page: document.documentElement.scrollWidth,
      }));
      expect(width.page, `${name} at ${viewport.width}px`).toBeLessThanOrEqual(width.viewport);
    }
  }
});

test('new tools integrate with favorites and recent history', async ({ page }) => {
  await page.goto('/');
  await openTool(page, 'Chmod calculator');
  await page.locator('[data-favorite="chmod"]').click();
  await expect(page.getByRole('button', { name: /Favorites 1/ })).toBeVisible();
  await page.getByRole('button', { name: /History/ }).click();
  await expect(page.getByRole('button', { name: /Chmod calculator/ })).toBeVisible();
  await page.getByRole('button', { name: /Favorites 1/ }).click();
  await expect(page.getByRole('button', { name: /Chmod calculator/ })).toBeVisible();
});

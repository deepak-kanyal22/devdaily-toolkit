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

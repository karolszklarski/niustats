import { test, expect } from './fixtures.js';

const PAGES = ['/', '/pull.html', '/data.html', '/privacy.html'];

for (const path of PAGES) {
  test(`${path} contacts no other server and sets no cookies`, async ({ page, baseURL }) => {
    const external = [];
    page.on('request', (request) => {
      if (!request.url().startsWith(baseURL)) external.push(request.url());
    });
    await page.goto(path, { waitUntil: 'networkidle' });

    expect(external).toEqual([]);
    expect(await page.context().cookies()).toEqual([]);
  });
}

for (const path of ['/', '/pull.html', '/privacy.html']) {
  test(`${path} links the policy`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('.links').getByRole('link', { name: 'Privacy policy' })).toHaveAttribute('href', 'privacy.html');
  });
}

test('the policy names the controller and everything the site stores', async ({ page }) => {
  await page.goto('/privacy.html');

  await expect(page.getByRole('link', { name: 'szklarskikarol@gmail.com' })).toHaveAttribute(
    'href',
    'mailto:szklarskikarol@gmail.com',
  );
  const table = page.locator('table');
  for (const name of ['vehicles', 'trips', 'units']) {
    await expect(table.locator('code', { hasText: new RegExp(`^${name}$`) })).toHaveCount(1);
  }
});

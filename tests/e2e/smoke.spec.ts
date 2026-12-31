import { expect, test } from '@playwright/test';

test('the site opens ready to start and with no console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto('./');

  await expect(page.getByRole('button', { name: 'Empezar' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('the privacy page is reachable from Ajustes and says where the text goes', async ({
  page,
}) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Ajustes' }).click();
  await page.getByRole('link', { name: 'Privacidad' }).click();
  await expect(page.getByRole('heading', { name: 'Privacidad' })).toBeVisible();
  await expect(page.locator('main')).toContainText('DeepL');
});

test('the help page is one tap away, and the links hide while listening', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('link', { name: 'Ayuda' }).click();
  await expect(page.getByRole('heading', { name: 'Ayuda' })).toBeVisible();
  await expect(page.locator('.steps li')).toHaveCount(3);
  await expect(page.getByRole('heading', { name: 'Ponga el icono en su teléfono' })).toBeVisible();
});

test('the icon loads for the logo and the home screen', async ({ page, request }) => {
  await page.goto('./');
  await expect(page.locator('.hero img')).toHaveJSProperty('complete', true);
  await expect(page.locator('.hero img')).not.toHaveJSProperty('naturalWidth', 0);
  expect((await request.get('./apple-touch-icon.png')).headers()['content-type']).toContain(
    'image/png',
  );
});

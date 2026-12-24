import { expect, test } from '@playwright/test';

// A stand-in for the browser's recognizer, so tests never call a real speech service.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    class FakeRecognition {
      onstart?: () => void;
      onresult?: (event: unknown) => void;
      start() {
        setTimeout(() => {
          this.onstart?.();
          const result = Object.assign([{ transcript: 'Turn to John chapter 3' }], {
            isFinal: true,
          });
          this.onresult?.({ resultIndex: 0, results: [result] });
        }, 10);
      }
      abort() {}
    }
    Object.assign(window, {
      SpeechRecognition: FakeRecognition,
      webkitSpeechRecognition: FakeRecognition,
    });
  });
});

test('shows recognized English and keeps it out of the report', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto('./prueba.html');
  await page.getByRole('button', { name: 'Empezar' }).click();

  await expect(page.locator('.transcript')).toHaveText('Turn to John chapter 3');
  await expect(page.locator('pre')).toContainText('results: 1');
  await expect(page.locator('pre')).not.toContainText('John');

  await page.getByRole('button', { name: 'Detener' }).click();
  await expect(page.getByRole('status')).toHaveText('Detenido');
  expect(errors).toEqual([]);
});

import { expect, test } from '@playwright/test';

// Fake recognizer and fake Worker: tests never call real services.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    class FakeRecognition {
      onstart?: () => void;
      onresult?: (event: unknown) => void;
      start() {
        setTimeout(() => {
          this.onstart?.();
          const transcript = 'God so loved the whole world.';
          const result = Object.assign([{ transcript }], { isFinal: true });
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

test('shows Spanish subtitles for what was heard', async ({ page }) => {
  await page.route('https://worker.test/translate', (route) =>
    route.fulfill({
      json: { text: 'De tal manera amó Dios al mundo.' },
      headers: { 'Access-Control-Allow-Origin': '*' },
    }),
  );
  await page.goto('./envivo.html');
  await page.getByRole('button', { name: 'Empezar' }).click();
  await expect(page.locator('.subtitles p')).toHaveText('De tal manera amó Dios al mundo.');
});

test('shows the English and says so when translation fails', async ({ page }) => {
  await page.route('https://worker.test/translate', (route) =>
    route.fulfill({ status: 429, json: {}, headers: { 'Access-Control-Allow-Origin': '*' } }),
  );
  await page.goto('./envivo.html');
  await page.getByRole('button', { name: 'Empezar' }).click();
  await expect(page.locator('.subtitles p')).toHaveText('God so loved the whole world.');
  await expect(page.locator('.notice')).toContainText('Traducción en pausa');
});

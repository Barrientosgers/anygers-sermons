import { expect, test } from '@playwright/test';

// Fake recognizer and fake Worker: tests never call real services.
let blocked: string[] = [];
test.afterEach(() => expect(blocked).toEqual([]));
test.beforeEach(async ({ page }) => {
  blocked = [];
  page.on('console', (m) => m.text().includes('Content Security Policy') && blocked.push(m.text()));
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

test('reads the Spanish aloud after one tap', async ({ page }) => {
  await page.addInitScript(() => {
    const spoken: string[] = [];
    Object.assign(window, { spoken });
    // A fake voice that finishes at once and remembers what it was asked to say.
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        getVoices: () => [],
        cancel() {},
        speak(utterance: SpeechSynthesisUtterance) {
          spoken.push(utterance.text);
          setTimeout(() => utterance.onend?.(new Event('end') as SpeechSynthesisEvent), 5);
        },
      },
    });
  });
  await page.route('https://worker.test/translate', (route) =>
    route.fulfill({
      json: { text: 'De tal manera amó Dios al mundo.' },
      headers: { 'Access-Control-Allow-Origin': '*' },
    }),
  );
  await page.goto('./envivo.html');
  // The voice is on by default: one tap is enough.
  await page.getByRole('button', { name: 'Empezar' }).click();
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { spoken: string[] }).spoken))
    .toEqual(['Voz activada.', 'De tal manera amó Dios al mundo.']);
});

test('shows a verse card for a reference', async ({ page }) => {
  await page.addInitScript(() => {
    const Fake = (window as unknown as { SpeechRecognition: { prototype: FakeSession } })
      .SpeechRecognition;
    Fake.prototype.start = function (this: FakeSession) {
      setTimeout(() => {
        const transcript = 'Please open your Bibles to John 3:16.';
        const result = Object.assign([{ transcript }], { isFinal: true });
        this.onresult?.({ resultIndex: 0, results: [result] });
      }, 10);
    };
  });
  await page.route('https://worker.test/translate', (route) =>
    route.fulfill({
      json: { text: 'Abran sus Biblias en Juan 3:16.' },
      headers: { 'Access-Control-Allow-Origin': '*' },
    }),
  );
  await page.goto('./envivo.html');
  await page.getByRole('button', { name: 'Empezar' }).click();
  await expect(page.locator('.subtitles cite')).toHaveText('Juan 3:16 (RV 1909)');
  await expect(page.locator('.subtitles blockquote')).toContainText('de tal manera amó Dios');
  await page.getByRole('button', { name: 'Detener' }).click();
  await page.getByRole('link', { name: 'Mis sermones' }).click();
  await page.locator('#app > button').first().click();
  await expect(page.locator('.verse cite')).toHaveText('Juan 3:16 (RV 1909)');
});

interface FakeSession {
  start(): void;
  onresult?: (event: unknown) => void;
}

test('has a policy that only allows our own code and our Worker', async ({ page }) => {
  await page.goto('./');
  const policy = page.locator('meta[http-equiv="Content-Security-Policy"]');
  await expect(policy).toHaveAttribute('content', /script-src 'self';/);
  await expect(policy).toHaveAttribute('content', /connect-src 'self' https:\/\/worker\.test;/);
});

test('uses the saved church words before translating', async ({ page }) => {
  const sent: string[] = [];
  await page.route('https://worker.test/translate', (route) => {
    sent.push((route.request().postDataJSON() as { text: string }).text);
    return route.fulfill({
      json: { text: 'Hola.' },
      headers: { 'Access-Control-Allow-Origin': '*' },
    });
  });
  await page.goto('./');
  await page.getByRole('button', { name: 'Ajustes' }).click();
  await page.getByLabel('Palabra correcta').fill('Earth');
  await page.getByLabel('El teléfono escribe (opcional)').fill('world');
  await page.getByRole('button', { name: 'Agregar' }).click();
  await page.reload();
  await page.getByRole('button', { name: 'Empezar' }).click();
  await expect.poll(() => sent).toEqual(['God so loved the whole Earth.']);
});

test('saves the sermon on the phone, shows it, and deletes it', async ({ page }) => {
  await page.route('https://worker.test/translate', (route) =>
    route.fulfill({
      json: { text: 'De tal manera amó Dios al mundo.' },
      headers: { 'Access-Control-Allow-Origin': '*' },
    }),
  );
  await page.goto('./');
  await page.getByRole('button', { name: 'Empezar' }).click();
  await expect(page.locator('.subtitles p')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Mis sermones' })).toBeHidden();
  await page.getByRole('button', { name: 'Detener' }).click();
  await page.getByRole('link', { name: 'Mis sermones' }).click();
  await page.locator('#app > button').first().click();
  await expect(page.getByText('De tal manera amó Dios al mundo.')).toBeVisible();
  await expect(page.getByText('God so loved the whole world.')).toBeHidden();
  await page.getByRole('button', { name: 'Mostrar inglés' }).click();
  await expect(page.getByText('God so loved the whole world.')).toBeVisible();
  page.on('dialog', (dialog) => void dialog.accept());
  await page.getByRole('button', { name: 'Borrar este sermón' }).click();
  await expect(page.getByText('Todavía no hay sermones guardados.')).toBeVisible();
});

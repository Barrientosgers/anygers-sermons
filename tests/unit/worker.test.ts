import { afterEach, describe, expect, it, vi } from 'vitest';
import worker, { MAX_TEXT_CHARS } from '../../worker/index';

const env = { DEEPL_API_KEY: 'fake-key', ALLOWED_ORIGINS: 'https://app.test' };

const call = (text: string, origin = 'https://app.test') =>
  worker.fetch(
    new Request('https://worker.test/translate', {
      method: 'POST',
      headers: { Origin: origin },
      body: JSON.stringify({ text }),
    }),
    env,
  );

// CI never calls real services: DeepL is always replaced here.
function fakeDeepL(status: number, body: object = {}) {
  const spy = vi.fn<typeof fetch>(async () => Response.json(body, { status }));
  vi.stubGlobal('fetch', spy);
  return spy;
}

afterEach(() => vi.unstubAllGlobals());

describe('worker /translate', () => {
  it('asks DeepL for Latin American Spanish and returns the text', async () => {
    const deepl = fakeDeepL(200, { translations: [{ text: 'Hola' }] });
    const response = await call('Hello');
    expect(await response.json()).toEqual({ text: 'Hola' });
    expect(JSON.parse(deepl.mock.calls[0]?.[1]?.body as string)).toMatchObject({
      target_lang: 'ES-419',
      text: ['Hello'],
    });
  });

  it('refuses other sites and oversized text without calling DeepL', async () => {
    const deepl = fakeDeepL(200);
    expect((await call('Hello', 'https://other.test')).status).toBe(403);
    expect((await call('a'.repeat(MAX_TEXT_CHARS + 1))).status).toBe(400);
    expect(deepl).not.toHaveBeenCalled();
  });

  it('tells the app whether trying again can help', async () => {
    fakeDeepL(456);
    expect((await call('Hello')).status).toBe(429);
    fakeDeepL(429);
    expect((await call('Hello')).status).toBe(503);
  });

  it('never logs', async () => {
    const logs = (['log', 'info', 'warn', 'error'] as const).map((m) => vi.spyOn(console, m));
    fakeDeepL(500);
    await call('secret sermon words');
    for (const log of logs) expect(log).not.toHaveBeenCalled();
  });
});

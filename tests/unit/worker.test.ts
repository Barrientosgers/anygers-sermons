import { afterEach, describe, expect, it, vi } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import worker, { MAX_TEXT_CHARS, UsageMeter } from '../../worker/index';

/** A real SQLite database behind the same `exec` shape Cloudflare provides. */
function newMeter() {
  const db = new DatabaseSync(':memory:');
  const exec = (query: string, ...bindings: (string | number)[]) => {
    const rows = db.prepare(query).all(...bindings);
    return { toArray: () => rows };
  };
  return new UsageMeter({ storage: { sql: { exec } } } as unknown as DurableState, {});
}

let meter = newMeter();
const env = {
  DEEPL_API_KEY: 'fake-key',
  ALLOWED_ORIGINS: 'https://app.test',
  DAILY_CHARS: '5000',
  MONTHLY_CHARS: '20000',
  REQUESTS_PER_MINUTE: '100',
  USAGE: { getByName: () => meter },
};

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

afterEach(() => {
  vi.unstubAllGlobals();
  meter = newMeter();
});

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

describe('usage limits', () => {
  const caps = { dailyChars: 100, monthlyChars: 150, requestsPerMinute: 3 };
  const day1 = Date.UTC(2026, 0, 1, 12);
  const day2 = Date.UTC(2026, 0, 2, 12);
  const nextMonth = Date.UTC(2026, 1, 1, 12);

  it('stops at the daily and monthly caps, and resets with the period', () => {
    expect(meter.consume('a', 100, caps, day1)).toBe('ok');
    expect(meter.consume('a', 1, caps, day1)).toBe('cap');
    expect(meter.consume('a', 50, caps, day2)).toBe('ok');
    expect(meter.consume('a', 1, caps, day2)).toBe('cap');
    expect(meter.consume('a', 100, caps, nextMonth)).toBe('ok');
  });

  it('limits each device per minute', () => {
    for (let i = 0; i < 3; i++) expect(meter.consume('a', 1, caps, day1)).toBe('ok');
    expect(meter.consume('a', 1, caps, day1)).toBe('slow-down');
    expect(meter.consume('b', 1, caps, day1)).toBe('ok');
    expect(meter.consume('a', 1, caps, day1 + 60_000)).toBe('ok');
  });

  it('never calls DeepL once the cap is reached, or if limits are missing', async () => {
    const deepl = fakeDeepL(200, { translations: [{ text: 'Hola' }] });
    meter.consume('x', 5000, { ...caps, dailyChars: 5000, monthlyChars: 20000 });
    expect((await call('Hello')).status).toBe(429);
    meter = newMeter();
    const request = new Request('https://worker.test/translate', {
      method: 'POST',
      headers: { Origin: 'https://app.test' },
      body: JSON.stringify({ text: 'Hello' }),
    });
    expect((await worker.fetch(request, { ...env, REQUESTS_PER_MINUTE: '' })).status).toBe(503);
    expect(deepl).not.toHaveBeenCalled();
  });
});

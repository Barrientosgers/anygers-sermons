// Cloudflare Worker: keeps the DeepL key off the phone.
// NEVER log request or reply text (BUILD_PROMPT B2, Legal rule 5).
// Deploy with scripts/deploy-worker.sh. Limits are set in wrangler.jsonc.
import type { Caps, UsageMeter } from './meter';

export { UsageMeter } from './meter';

export interface Env {
  DEEPL_API_KEY: string;
  /** Comma-separated list of app addresses allowed to call us. */
  ALLOWED_ORIGINS: string;
  /** DeepL target language. ES-419 is Latin American Spanish. */
  TARGET_LANG?: string;
  DAILY_CHARS: string;
  MONTHLY_CHARS: string;
  REQUESTS_PER_MINUTE: string;
  USAGE: { getByName(name: string): Pick<UsageMeter, 'consume' | 'used'> };
}

export const MAX_TEXT_CHARS = 1000;
const DEEPL_URL = 'https://api-free.deepl.com/v2/translate';

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin') ?? '';
    if (!env.ALLOWED_ORIGINS.split(',').includes(origin))
      return new Response(null, { status: 403 });

    const cors = { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' };
    const reply = (status: number, body: object) => Response.json(body, { status, headers: cors });

    // A missing or mistyped limit counts as zero, so nothing gets through unmetered.
    const caps: Caps = {
      dailyChars: Number(env.DAILY_CHARS) || 0,
      monthlyChars: Number(env.MONTHLY_CHARS) || 0,
      requestsPerMinute: Number(env.REQUESTS_PER_MINUTE) || 0,
    };
    const meter = () => env.USAGE.getByName('all');

    const { pathname } = new URL(request.url);
    if (pathname === '/usage' && request.method === 'GET') {
      const { day, month } = await meter().used();
      return reply(200, {
        day: { used: day.chars, cap: caps.dailyChars },
        month: { used: month.chars, cap: caps.monthlyChars },
      });
    }
    if (pathname !== '/translate') return reply(404, { error: 'not-found' });
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          ...cors,
          'Access-Control-Allow-Methods': 'POST',
          'Access-Control-Allow-Headers': 'Content-Type',
        },
      });
    }
    if (request.method !== 'POST') return reply(405, { error: 'method' });

    const body = (await request.json().catch(() => null)) as { text?: unknown } | null;
    const text = typeof body?.text === 'string' ? body.text.trim() : '';
    if (!text || text.length > MAX_TEXT_CHARS) return reply(400, { error: 'text' });

    // Counted before calling DeepL, so a failed call can only make us more careful.
    const client = request.headers.get('CF-Connecting-IP') ?? 'unknown';
    const verdict = await meter().consume(client, text.length, caps);
    if (verdict === 'slow-down') return reply(503, { error: 'busy' });
    if (verdict === 'cap') return reply(429, { error: 'cap' });

    let response: Response;
    try {
      response = await fetch(DEEPL_URL, {
        method: 'POST',
        headers: {
          Authorization: `DeepL-Auth-Key ${env.DEEPL_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: [text],
          source_lang: 'EN',
          target_lang: env.TARGET_LANG ?? 'ES-419',
        }),
      });
    } catch {
      return reply(503, { error: 'busy' });
    }

    // https://developers.deepl.com/docs/best-practices/error-handling
    if (response.status === 456) return reply(429, { error: 'quota' });
    if (response.status === 429 || response.status >= 500) return reply(503, { error: 'busy' });
    if (!response.ok) return reply(502, { error: 'service' });

    const data = (await response.json()) as { translations?: { text?: string }[] };
    const spanish = data.translations?.[0]?.text;
    return spanish ? reply(200, { text: spanish }) : reply(502, { error: 'service' });
  },
};

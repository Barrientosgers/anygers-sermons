// Cloudflare Worker: keeps the DeepL key off the phone.
// NEVER log request or reply text (BUILD_PROMPT B2, Legal rule 5).
// NOT READY TO DEPLOY: daily/monthly caps and the per-device rate limit are still missing.
export interface Env {
  DEEPL_API_KEY: string;
  /** Comma-separated list of app addresses allowed to call us. */
  ALLOWED_ORIGINS: string;
  /** DeepL target language. ES-419 is Latin American Spanish. */
  TARGET_LANG?: string;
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

    if (new URL(request.url).pathname !== '/translate') return reply(404, { error: 'not-found' });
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

// The translation boundary (BUILD_PROMPT B4). The app never calls DeepL directly: the key
// lives in our Cloudflare Worker.
export interface Translator {
  translate(english: string): Promise<string>;
}

export class TranslateError extends Error {
  constructor(
    message: string,
    /** false when trying again cannot help (no quota, not configured). */
    readonly retryable: boolean,
  ) {
    super(message);
  }
}

export class WorkerTranslator implements Translator {
  constructor(private readonly baseUrl: string) {}

  async translate(english: string): Promise<string> {
    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}/translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: english }),
        signal: AbortSignal.timeout(10_000),
      });
    } catch {
      throw new TranslateError('network', true);
    }
    if (!response.ok)
      throw new TranslateError(`status ${response.status}`, response.status === 503);
    const body = (await response.json()) as { text?: unknown };
    if (typeof body.text !== 'string') throw new TranslateError('bad reply', false);
    return body.text;
  }
}

/** Used until a Worker address is configured. */
export class NotConnected implements Translator {
  translate(): Promise<string> {
    return Promise.reject(new TranslateError('not connected', false));
  }
}

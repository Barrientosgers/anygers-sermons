// Translates one piece at a time so subtitles stay in order. Retries are few and spaced out;
// we never retry forever (BUILD_PROMPT B2, Free rule 3).
import { TranslateError, type Translator } from './translator';

export const RETRY_DELAYS_MS = [1000, 3000];
/** Waiting pieces are joined up to this size, to catch up after a delay. */
export const BATCH_CHARS = 800;

export interface Subtitle {
  english: string;
  /** Missing when translation is paused; the screen then shows the English. */
  spanish?: string;
}

export class TranslationQueue {
  private readonly waiting: string[] = [];
  private busy = false;
  private blocked = false;
  private failing = false;

  constructor(
    private readonly translator: Translator,
    private readonly show: (subtitle: Subtitle) => void,
    private readonly paused: (isPaused: boolean) => void,
    private readonly sleep = (ms: number) => new Promise<void>((done) => setTimeout(done, ms)),
  ) {}

  push(english: string): void {
    this.waiting.push(english);
    void this.drain();
  }

  private async drain(): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    while (this.waiting.length) {
      let english = this.waiting.shift() as string;
      while (this.waiting[0] && english.length + this.waiting[0].length < BATCH_CHARS) {
        english += ` ${this.waiting.shift()}`;
      }
      const spanish = await this.attempt(english);
      this.show(spanish === undefined ? { english } : { english, spanish });
    }
    this.busy = false;
  }

  private async attempt(english: string): Promise<string | undefined> {
    if (this.blocked) return undefined;
    // While the service is down, try each new piece only once.
    const delays = this.failing ? [] : RETRY_DELAYS_MS;
    for (let tries = 0; ; tries++) {
      try {
        const spanish = await this.translator.translate(english);
        this.failing = false;
        this.paused(false);
        return spanish;
      } catch (error) {
        const retryable = error instanceof TranslateError && error.retryable;
        const delay = delays[tries];
        if (retryable && delay !== undefined) {
          await this.sleep(delay);
          continue;
        }
        this.blocked = !retryable;
        this.failing = true;
        this.paused(true);
        return undefined;
      }
    }
  }
}

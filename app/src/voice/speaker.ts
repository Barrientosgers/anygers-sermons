// Reads translated sentences aloud, one after another.
// Catch-up rule (BUILD_PROMPT B6.5): when more than 2 sentences are waiting, join them (no gaps
// between sentences) and speak a little faster. Nothing is skipped.
import type { Voice, VoiceOptions } from './voice';

export const MERGE_CHARS = 400;
export const MAX_RATE = 1.6;

export function catchUpRate(base: number, waiting: number): number {
  const boost = waiting > 4 ? 1.3 : waiting > 2 ? 1.15 : 1;
  return Math.max(base, Math.min(MAX_RATE, base * boost));
}

/** How long to wait for the phone to say it finished, before moving on anyway. */
export function timeoutMs(text: string, rate: number): number {
  // About 8 characters a second is deliberately slow, so we never cut a voice off early.
  return 5000 + (text.length / (8 * rate)) * 1000;
}

export class Speaker {
  private readonly waiting: string[] = [];
  private enabled = false;
  private speaking = false;
  private turn = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(
    private readonly voice: Voice,
    private readonly options: () => VoiceOptions,
  ) {}

  /** Call from a tap: iPhones only allow speech that a tap has started. */
  enable(greeting: string): void {
    this.enabled = true;
    this.say(greeting);
  }

  disable(): void {
    this.enabled = false;
    this.waiting.length = 0;
    this.turn++;
    this.speaking = false;
    clearTimeout(this.timer);
    this.voice.stop();
  }

  say(text: string): void {
    if (!this.enabled) return;
    this.waiting.push(text);
    this.next();
  }

  private next(): void {
    if (this.speaking || !this.waiting.length) return;
    const backlog = this.waiting.length;
    let text = this.waiting.shift() as string;
    while (backlog > 2 && this.waiting[0] && text.length + this.waiting[0].length < MERGE_CHARS) {
      text += ` ${this.waiting.shift()}`;
    }
    const options = this.options();
    const rate = catchUpRate(options.rate ?? 1, backlog);

    this.speaking = true;
    const turn = ++this.turn;
    // Phones sometimes never report the end of speech; each piece finishes only once.
    const done = () => {
      if (turn !== this.turn) return;
      this.turn++;
      this.speaking = false;
      clearTimeout(this.timer);
      this.next();
    };
    this.timer = setTimeout(
      () => {
        this.voice.stop();
        done();
      },
      timeoutMs(text, rate),
    );
    this.voice.speak(text, { start: () => {}, end: done, error: done }, { ...options, rate });
  }
}

// Web Speech API (https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition).
// The browser turns microphone audio into text. It can end a session on its own, so we
// start a new one each time until the user presses stop.
import type { SpeechEvents, SpeechSource } from './source';

// TypeScript ships no types for the constructor, so we declare the few members we use.
export interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onresult: ((event: ResultEvent) => void) | null;
  start(): void;
  abort(): void;
}
export interface ResultEvent {
  resultIndex: number;
  results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>;
}
export type RecognitionConstructor = new () => Recognition;

/** Errors where trying again cannot help. */
const FATAL = new Set([
  'not-allowed',
  'service-not-allowed',
  'language-not-supported',
  'audio-capture',
]);
/** Give up after this many failed sessions in a row, so we never retry forever. */
export const MAX_FAILURES = 5;
/** A session this long counts as healthy even if nobody spoke. */
const HEALTHY_MS = 2000;

export function findRecognition(scope: object): RecognitionConstructor | undefined {
  const w = scope as {
    SpeechRecognition?: RecognitionConstructor;
    webkitSpeechRecognition?: RecognitionConstructor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

export class WebSpeechSource implements SpeechSource {
  private current: Recognition | undefined;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private wanted = false;
  private failures = 0;

  constructor(
    private readonly Recognizer: RecognitionConstructor,
    private readonly events: SpeechEvents,
  ) {}

  start(): void {
    if (this.wanted) return;
    this.wanted = true;
    this.failures = 0;
    this.open();
  }

  stop(): void {
    this.wanted = false;
    this.close();
    this.events.state('stopped');
  }

  private close(): void {
    clearTimeout(this.timer);
    const old = this.current;
    this.current = undefined;
    old?.abort();
  }

  private open(): void {
    const recognition = new this.Recognizer();
    recognition.lang = 'en-US';
    recognition.continuous = true;
    recognition.interimResults = true;

    let startedAt = Date.now();
    let heard = false;
    let errored = false;
    // A closed session may still fire events; only the current one counts.
    const live = () => this.current === recognition;

    recognition.onstart = () => {
      if (!live()) return;
      startedAt = Date.now();
      this.events.log('listening started');
      this.events.state('listening');
    };
    recognition.onresult = (event) => {
      if (!live()) return;
      heard = true;
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result?.[0]?.transcript.trim();
        if (!result || !text) continue;
        if (result.isFinal) this.events.final(text);
        else interim += `${text} `;
      }
      this.events.interim(interim.trim());
    };
    recognition.onerror = ({ error }) => {
      if (!live()) return;
      this.events.log(`error: ${error}`);
      // Silence is normal (a prayer, a pause). Any other error counts against the session.
      if (error !== 'no-speech') errored = true;
      if (FATAL.has(error)) {
        this.wanted = false;
        this.events.state('failed');
      }
    };
    recognition.onend = () => {
      if (!live()) return;
      this.events.log('listening ended');
      this.current = undefined;
      if (!this.wanted) return;
      const healthy = heard || (!errored && Date.now() - startedAt >= HEALTHY_MS);
      this.restart(healthy);
    };

    this.current = recognition;
    try {
      recognition.start();
    } catch (error) {
      this.events.log(`could not start: ${error instanceof Error ? error.name : 'unknown'}`);
      this.current = undefined;
      this.restart(false);
    }
  }

  private restart(healthy: boolean): void {
    this.failures = healthy ? 0 : this.failures + 1;
    if (this.failures >= MAX_FAILURES) {
      this.wanted = false;
      this.events.log(`gave up after ${MAX_FAILURES} failures in a row`);
      this.events.state('failed');
      return;
    }
    // Restart at once after a healthy session; otherwise wait 0.5s, 1s, 2s, 4s.
    const delay = healthy ? 0 : 250 * 2 ** this.failures;
    this.events.state('restarting');
    this.timer = setTimeout(() => this.open(), delay);
  }
}

// The speech-to-text boundary (BUILD_PROMPT B4). The app only talks to this interface.
export interface SpeechEvents {
  /** Words still being guessed; replaced by the next call. */
  interim(text: string): void;
  /** Words the recognizer has settled on. */
  final(text: string): void;
  state(state: 'listening' | 'restarting' | 'stopped' | 'failed'): void;
  /** Diagnostics only. Never put transcript text in here. */
  log(message: string): void;
}

export interface SpeechSource {
  start(): void;
  stop(): void;
}

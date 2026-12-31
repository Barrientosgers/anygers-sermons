// The text-to-speech boundary (BUILD_PROMPT B4).
export interface VoiceEvents {
  start(): void;
  end(): void;
  error(reason: string): void;
}

export interface VoiceOptions {
  /** 1 is the voice's normal speed. */
  rate?: number;
  /** A name from the phone's voice list; the preferred Spanish voice if missing. */
  voiceName?: string;
}

export interface Voice {
  speak(text: string, events: VoiceEvents, options?: VoiceOptions): void;
  stop(): void;
}

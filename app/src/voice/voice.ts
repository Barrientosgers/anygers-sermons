// The text-to-speech boundary (BUILD_PROMPT B4).
export interface VoiceEvents {
  start(): void;
  end(): void;
  error(reason: string): void;
}

export interface Voice {
  speak(text: string, events: VoiceEvents): void;
  stop(): void;
}

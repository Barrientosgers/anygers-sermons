// speechSynthesis (https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis):
// the phone reads text aloud with a built-in voice.
import { pickSpanishVoice } from './pick';
import type { Voice, VoiceEvents, VoiceOptions } from './voice';

export class WebVoice implements Voice {
  speak(text: string, events: VoiceEvents, options: VoiceOptions = {}): void {
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = speechSynthesis.getVoices();
    const voice =
      voices.find((candidate) => candidate.name === options.voiceName) ?? pickSpanishVoice(voices);
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang ?? 'es-US';
    utterance.rate = options.rate ?? 1;
    utterance.onstart = () => events.start();
    utterance.onend = () => events.end();
    utterance.onerror = (event) => events.error(event.error);
    speechSynthesis.speak(utterance);
  }

  stop(): void {
    speechSynthesis.cancel();
  }
}

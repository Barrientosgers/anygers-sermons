// speechSynthesis (https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis):
// the phone reads text aloud with a built-in voice.
import { pickSpanishVoice } from './pick';
import type { Voice, VoiceEvents } from './voice';

export class WebVoice implements Voice {
  speak(text: string, events: VoiceEvents): void {
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = pickSpanishVoice(speechSynthesis.getVoices());
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang ?? 'es-US';
    utterance.onstart = () => events.start();
    utterance.onend = () => events.end();
    utterance.onerror = (event) => events.error(event.error);
    speechSynthesis.speak(utterance);
  }

  stop(): void {
    speechSynthesis.cancel();
  }
}

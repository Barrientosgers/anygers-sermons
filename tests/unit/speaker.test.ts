import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { catchUpRate, MAX_RATE, Speaker, timeoutMs } from '../../app/src/voice/speaker';
import type { Voice, VoiceEvents, VoiceOptions } from '../../app/src/voice/voice';

class FakeVoice implements Voice {
  said: { text: string; events: VoiceEvents; rate: number | undefined }[] = [];
  stops = 0;
  speak(text: string, events: VoiceEvents, options?: VoiceOptions): void {
    this.said.push({ text, events, rate: options?.rate });
  }
  stop(): void {
    this.stops++;
  }
  finish(): void {
    this.said.at(-1)?.events.end();
  }
}

describe('Speaker', () => {
  let voice: FakeVoice;
  let speaker: Speaker;
  beforeEach(() => {
    vi.useFakeTimers();
    voice = new FakeVoice();
    speaker = new Speaker(voice, () => ({ rate: 1 }));
  });
  afterEach(() => vi.useRealTimers());
  const texts = () => voice.said.map((s) => s.text);

  it('stays silent until turned on', () => {
    speaker.say('Hola.');
    expect(texts()).toEqual([]);
  });
  it('speaks one sentence at a time, in order', () => {
    speaker.enable('Uno.');
    speaker.say('Dos.');
    expect(texts()).toEqual(['Uno.']);
    voice.finish();
    expect(texts()).toEqual(['Uno.', 'Dos.']);
  });
  it('joins and speeds up when it falls behind', () => {
    speaker.enable('Uno.');
    for (const text of ['Dos.', 'Tres.', 'Cuatro.']) speaker.say(text);
    voice.finish();
    expect(texts()[1]).toBe('Dos. Tres. Cuatro.');
    expect(voice.said[1]?.rate).toBeCloseTo(1.15);
  });
  it('moves on if the phone never reports the end, and ignores a late report', () => {
    speaker.enable('Uno.');
    speaker.say('Dos.');
    speaker.say('Tres.');
    vi.advanceTimersByTime(timeoutMs('Uno.', 1));
    expect(texts()).toEqual(['Uno.', 'Dos.']);
    voice.said[0]?.events.end();
    expect(texts()).toEqual(['Uno.', 'Dos.']);
  });
  it('forgets what was waiting when turned off', () => {
    speaker.enable('Uno.');
    speaker.say('Dos.');
    speaker.disable();
    voice.said[0]?.events.end();
    expect(texts()).toEqual(['Uno.']);
    expect(voice.stops).toBe(1);
  });
});

describe('catchUpRate', () => {
  it('keeps the chosen speed when up to date and never passes the limit', () => {
    expect(catchUpRate(1, 2)).toBe(1);
    expect(catchUpRate(1.3, 10)).toBe(MAX_RATE);
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MAX_FAILURES, WebSpeechSource, type Recognition } from '../../app/src/speech/web';

const sessions: FakeRecognition[] = [];

class FakeRecognition implements Recognition {
  lang = '';
  continuous = false;
  interimResults = false;
  onstart: Recognition['onstart'] = null;
  onend: Recognition['onend'] = null;
  onerror: Recognition['onerror'] = null;
  onresult: Recognition['onresult'] = null;
  aborted = false;
  constructor() {
    sessions.push(this);
  }
  start() {
    this.onstart?.();
  }
  abort() {
    this.aborted = true;
  }
  say(transcript: string, isFinal: boolean) {
    this.onresult?.({
      resultIndex: 0,
      results: [Object.assign([{ transcript }], { isFinal })],
    });
  }
}

function setup() {
  const events = { interim: vi.fn(), final: vi.fn(), state: vi.fn(), log: vi.fn() };
  const source = new WebSpeechSource(FakeRecognition, events);
  source.start();
  return { source, events };
}
const latest = () => sessions.at(-1) as FakeRecognition;

beforeEach(() => {
  vi.useFakeTimers();
  sessions.length = 0;
});
afterEach(() => vi.useRealTimers());

describe('WebSpeechSource', () => {
  it('listens in English, continuously, with interim results', () => {
    setup();
    expect(latest()).toMatchObject({ lang: 'en-US', continuous: true, interimResults: true });
  });

  it('separates settled words from guesses', () => {
    const { events } = setup();
    latest().say('for God so', false);
    latest().say(' for God so loved ', true);
    expect(events.interim).toHaveBeenCalledWith('for God so');
    expect(events.final).toHaveBeenCalledExactlyOnceWith('for God so loved');
  });

  it('restarts at once after a session that heard something', () => {
    setup();
    latest().say('amen', true);
    latest().onend?.();
    vi.advanceTimersByTime(0);
    expect(sessions).toHaveLength(2);
  });

  it('gives up after repeated failures', () => {
    const { events } = setup();
    for (let i = 0; i < MAX_FAILURES; i++) {
      latest().onerror?.({ error: 'network' });
      latest().onend?.();
      vi.advanceTimersByTime(10_000);
    }
    expect(sessions).toHaveLength(MAX_FAILURES);
    expect(events.state).toHaveBeenLastCalledWith('failed');
  });

  it('keeps going through long silences', () => {
    setup();
    for (let i = 0; i < MAX_FAILURES * 2; i++) {
      vi.advanceTimersByTime(8000);
      latest().onerror?.({ error: 'no-speech' });
      latest().onend?.();
      vi.advanceTimersByTime(0);
    }
    expect(sessions).toHaveLength(MAX_FAILURES * 2 + 1);
  });

  it('does not retry when the microphone is refused', () => {
    const { events } = setup();
    latest().onerror?.({ error: 'not-allowed' });
    latest().onend?.();
    vi.advanceTimersByTime(10_000);
    expect(sessions).toHaveLength(1);
    expect(events.state).toHaveBeenLastCalledWith('failed');
  });

  it('stays stopped, and ignores late events, after stop', () => {
    const { source, events } = setup();
    const old = latest();
    source.stop();
    old.say('late words', true);
    old.onend?.();
    vi.advanceTimersByTime(10_000);
    expect(old.aborted).toBe(true);
    expect(sessions).toHaveLength(1);
    expect(events.final).not.toHaveBeenCalled();
  });
});

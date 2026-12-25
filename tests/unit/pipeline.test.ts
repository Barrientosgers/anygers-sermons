import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RETRY_DELAYS_MS, TranslationQueue } from '../../app/src/pipeline/queue';
import { MAX_CHARS, PAUSE_MS, Segmenter } from '../../app/src/pipeline/segmenter';
import { TranslateError } from '../../app/src/pipeline/translator';

describe('Segmenter', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const setup = () => {
    const emit = vi.fn<(sentence: string) => void>();
    return { emit, segmenter: new Segmenter(emit) };
  };

  it('merges short pieces and sends them at a pause', () => {
    const { emit, segmenter } = setup();
    segmenter.add('Amen.');
    segmenter.add('Turn with me');
    expect(emit).not.toHaveBeenCalled();
    vi.advanceTimersByTime(PAUSE_MS);
    expect(emit).toHaveBeenCalledExactlyOnceWith('Amen. Turn with me');
  });

  it('sends a whole sentence at once and keeps the rest', () => {
    const { emit, segmenter } = setup();
    segmenter.add('God so loved the whole world. And then');
    expect(emit).toHaveBeenCalledExactlyOnceWith('God so loved the whole world.');
    segmenter.flush();
    expect(emit).toHaveBeenLastCalledWith('And then');
  });

  it('splits long speech without punctuation, between words', () => {
    const { emit, segmenter } = setup();
    segmenter.add('grace '.repeat(100));
    segmenter.flush();
    const pieces = emit.mock.calls.map(([piece]) => piece);
    expect(pieces.every((piece) => piece.length <= MAX_CHARS)).toBe(true);
    expect(pieces.join(' ')).toBe('grace '.repeat(100).trim());
  });
});

describe('TranslationQueue', () => {
  const setup = (translate: (english: string) => Promise<string>) => {
    const spy = vi.fn(translate);
    const show = vi.fn();
    const paused = vi.fn();
    const sleep = vi.fn(async () => {});
    const queue = new TranslationQueue({ translate: spy }, show, paused, sleep);
    return { queue, spy, show, paused, sleep };
  };
  const settle = () => new Promise((done) => setTimeout(done, 0));

  it('shows translations in order', async () => {
    const { queue, show } = setup(async (english) => `es:${english}`);
    queue.push('one');
    queue.push('two');
    queue.push('three');
    await settle();
    expect(show.mock.calls.map(([s]) => s.spanish)).toEqual(['es:one', 'es:two three']);
  });

  it('retries a few times, then shows the English', async () => {
    const { queue, spy, show, paused } = setup(async () => {
      throw new TranslateError('busy', true);
    });
    queue.push('hello');
    await settle();
    expect(spy).toHaveBeenCalledTimes(RETRY_DELAYS_MS.length + 1);
    expect(show).toHaveBeenCalledWith({ english: 'hello' });
    expect(paused).toHaveBeenLastCalledWith(true);
    queue.push('again');
    await settle();
    expect(spy).toHaveBeenCalledTimes(RETRY_DELAYS_MS.length + 2);
  });

  it('stops calling when the quota is used up', async () => {
    const { queue, spy, sleep } = setup(async () => {
      throw new TranslateError('quota', false);
    });
    queue.push('one');
    await settle();
    queue.push('two');
    await settle();
    expect(spy).toHaveBeenCalledTimes(1);
    expect(sleep).not.toHaveBeenCalled();
  });
});

import { describe, expect, it } from 'vitest';
import { expired } from '../../app/src/storage/sermons';

const DAY = 24 * 60 * 60 * 1000;

describe('expired', () => {
  const now = 100 * DAY;
  const sermons = [
    { id: now - 29 * DAY, lines: [] },
    { id: now - 3 * DAY, lines: [] },
  ];
  it('keeps everything unless the user chose a limit', () => {
    expect(expired(sermons, 0, now)).toEqual([]);
  });
  it('picks only the ones older than the limit', () => {
    expect(expired(sermons, 4, now)).toEqual([now - 29 * DAY]);
  });
});

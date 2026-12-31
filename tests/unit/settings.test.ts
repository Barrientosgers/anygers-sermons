import { describe, expect, it } from 'vitest';
import { DEFAULTS, loadSettings, saveSettings } from '../../app/src/storage/settings';

function fakeStore(initial: string | null = null) {
  let value = initial;
  const store = { getItem: () => value, setItem: (_: string, next: string) => void (value = next) };
  return () => store;
}

describe('settings', () => {
  it('starts with the voice on', () => {
    expect(loadSettings(fakeStore())).toEqual(DEFAULTS);
    expect(DEFAULTS.speak).toBe(true);
  });
  it('remembers what was saved', () => {
    const store = fakeStore();
    saveSettings({ ...DEFAULTS, speak: false, rate: 0.9 }, store);
    expect(loadSettings(store)).toMatchObject({ speak: false, rate: 0.9 });
  });
  it('falls back to the defaults when storage is junk or blocked', () => {
    expect(loadSettings(fakeStore('not json'))).toEqual(DEFAULTS);
    const blocked = () => {
      throw new Error('blocked');
    };
    expect(loadSettings(blocked)).toEqual(DEFAULTS);
    expect(() => saveSettings(DEFAULTS, blocked)).not.toThrow();
  });
});

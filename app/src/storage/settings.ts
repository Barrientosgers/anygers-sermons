// Remembers choices on this phone with localStorage
// (https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage).
export interface Settings {
  speak: boolean;
  voiceName: string;
  rate: number;
  size: number;
  /** Delete saved sermons older than this; 0 keeps them. */
  keepWeeks: number;
}

export const DEFAULTS: Settings = { speak: true, voiceName: '', rate: 1, size: 32, keepWeeks: 0 };
const KEY = 'settings';

type Store = Pick<Storage, 'getItem' | 'setItem'>;

export function loadSettings(store: () => Store = () => localStorage): Settings {
  try {
    const saved = JSON.parse(store().getItem(KEY) ?? '{}') as Partial<Settings>;
    return { ...DEFAULTS, ...saved };
  } catch {
    // Storage can be blocked or hold junk; the app still works with the defaults.
    return { ...DEFAULTS };
  }
}

export function saveSettings(settings: Settings, store: () => Store = () => localStorage): void {
  try {
    store().setItem(KEY, JSON.stringify(settings));
  } catch {
    // Not saved; nothing else depends on it.
  }
}

// The church word list (BUILD_PROMPT B6.3): fixes names and words the phone mishears, before
// translating. The user's own words stay on the phone and are never put in this public code.
import { distance, sound } from '../pipeline/correct';

export interface Word {
  right: string;
  /** What the phone writes instead, if known. Replaced exactly. */
  heard?: string;
}

/** Long Bible names only: short ones are too close to ordinary English words. */
export const BIBLE_NAMES = [
  'Nebuchadnezzar',
  'Melchizedek',
  'Mephibosheth',
  'Zerubbabel',
  'Methuselah',
  'Bartimaeus',
  'Nicodemus',
  'Zacchaeus',
  'Bathsheba',
  'Barnabas',
  'Gethsemane',
  'Capernaum',
  'Golgotha',
  'Bethlehem',
  'Nazareth',
  'Pharisees',
  'Sadducees',
  'Philistines',
  'Galilee',
  'Jerusalem',
];

const KEY = 'words';
type Store = Pick<Storage, 'getItem' | 'setItem'>;

export function loadWords(store: () => Store = () => localStorage): Word[] {
  try {
    const saved: unknown = JSON.parse(store().getItem(KEY) ?? '[]');
    if (!Array.isArray(saved)) return [];
    return (saved as Partial<Word>[]).filter((w): w is Word => typeof w?.right === 'string');
  } catch {
    return [];
  }
}

export function saveWords(words: Word[], store: () => Store = () => localStorage): void {
  try {
    store().setItem(KEY, JSON.stringify(words));
  } catch {
    // Storage blocked: the list lasts until the page is closed.
  }
}

/** How different a heard phrase may be. Short words must match, or we would change real speech. */
const allowed = (term: string) => (term.length >= 9 ? 2 : term.length >= 6 ? 1 : 0);

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Replaces runs of words that sound almost like `term`. */
function replaceClose(text: string, term: string, limit: number): string {
  if (!limit) return text;
  const size = term.split(/\s+/).length;
  const words = [...text.matchAll(/[\p{L}\p{N}']+/gu)];
  let result = '';
  let done = 0;
  for (let i = 0; i + size <= words.length; i++) {
    const first = words[i] as RegExpExecArray;
    const last = words[i + size - 1] as RegExpExecArray;
    const end = last.index + last[0].length;
    const phrase = text.slice(first.index, end);
    const [a, b] = [phrase.toLowerCase(), term.toLowerCase()];
    // Leave exact matches and plain plurals ("Pharisee") as they were said.
    if (a === b || `${a}s` === b || a === `${b}s` || a === `${b}'s`) continue;
    if (distance(sound(phrase), sound(term)) > limit) continue;
    result += text.slice(done, first.index) + term;
    done = end;
    i += size - 1;
  }
  return result + text.slice(done);
}

export function applyWords(text: string, words: readonly Word[]): string {
  let result = text;
  for (const { right, heard } of words) {
    if (heard)
      result = result.replace(
        new RegExp(`(?<![\\p{L}])${escape(heard)}(?![\\p{L}])`, 'giu'),
        () => right,
      );
    result = replaceClose(result, right, allowed(right));
  }
  for (const name of BIBLE_NAMES) result = replaceClose(result, name, name.length >= 8 ? 1 : 0);
  return result;
}

// Fixes misheard Bible book names before translating (BUILD_PROMPT B6.3).
// Method: edit distance (how many letters must change) after a rough "sounds like" step
// (ph = f, double letters = one). It is simple to explain and test.
// To avoid changing ordinary speech, only a word right before "chapter N" or "N:N" is touched,
// and only when exactly one book is close enough.
import { BOOKS, findBook } from '../bible/books';

/** Levenshtein distance. */
export function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      const change = (row[j - 1] ?? 0) + (a[i - 1] === b[j - 1] ? 0 : 1);
      next[j] = Math.min(change, (row[j] ?? 0) + 1, (next[j - 1] ?? 0) + 1);
    }
    row = next;
  }
  return row[b.length] ?? 0;
}

// Numbered books share their last word ("Corinthians"), and the number stays as heard.
const NAMES = [...new Set(BOOKS.map((book) => book.english.replace(/^\d /, '')))];
const BEFORE_REFERENCE = /\b([A-Za-z]+)(?=,?\s+(?:chapter\s+\d|\d{1,3}:\d))/g;

export const sound = (word: string) =>
  word.toLowerCase().replaceAll('ph', 'f').replace(/(.)\1/g, '$1');

function closestName(word: string): string | undefined {
  // Short words are too easy to confuse ("job", "mark", "luke").
  const allowed = word.length >= 8 ? 2 : word.length >= 5 ? 1 : 0;
  const close = NAMES.filter((name) => distance(sound(word), sound(name)) <= allowed);
  return close.length === 1 ? close[0] : undefined;
}

export function correctBookNames(text: string): string {
  return text.replace(BEFORE_REFERENCE, (word: string) =>
    findBook(word) || NAMES.includes(word) ? word : (closestName(word) ?? word),
  );
}

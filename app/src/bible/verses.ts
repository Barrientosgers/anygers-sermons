// Spanish verse text from the bundled Reina-Valera 1909 (docs/BIBLE_SOURCE.md). Never generated.
// Each book is its own file, loaded only when it is first quoted.
import { BOOKS } from './books';
import type { Reference } from './references';

/** A card longer than this would push the subtitles off the screen. */
export const MAX_VERSES = 8;

const files = import.meta.glob<string[][]>('../../../data/bible/*.json', { import: 'default' });

/** The verses, or undefined if any of them does not exist: we show nothing rather than guess. */
export async function verseText({
  book,
  chapter,
  from,
  to,
}: Reference): Promise<string[] | undefined> {
  const number = String(BOOKS.indexOf(book) + 1).padStart(2, '0');
  const chapters = await files[`../../../data/bible/${number}.json`]?.();
  const verses = chapters?.[chapter - 1];
  if (!verses || to > verses.length) return undefined;
  const wanted = verses.slice(from - 1, Math.min(to, from - 1 + MAX_VERSES));
  // Brackets mark words the 1909 translators added; we keep the words and hide the marks.
  return wanted.every(Boolean) ? wanted.map((verse) => verse.replace(/[[\]]/g, '')) : undefined;
}

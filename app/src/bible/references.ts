// Finds Bible references in the English text: "John 3:16", "John chapter 3 verse 16",
// "Romans 8, verses 28 to 30". Anything doubtful is ignored (BUILD_PROMPT B2, Accuracy 5).
// Whether a verse number exists is checked later against the Bible text itself.
import { BOOKS, findBook, type Book } from './books';

export interface Reference {
  book: Book;
  chapter: number;
  from: number;
  to: number;
}

const names = [...BOOKS.map((b) => b.english.replace(/^\d /, '')), 'Psalm', 'Revelations']
  .concat('Song of Songs')
  .filter((name, i, all) => all.indexOf(name) === i)
  .sort((a, b) => b.length - a.length)
  .join('|');

const BOOK = `(?:(?:[123]|1st|2nd|3rd|first|second|third)\\s+)?(?:${names})`;
const RANGE = `(?:\\s*(?:-|–|to|through)\\s*(\\d{1,3}))?`;
// Either "3:16" or "chapter 3 verse 16" / "3, verses 16".
const PLACE = `(?:(\\d{1,3}):(\\d{1,3})|(?:chapter\\s+)?(\\d{1,3}),?\\s+(?:and\\s+)?verses?\\s+(\\d{1,3}))`;
const PATTERN = new RegExp(`\\b(${BOOK}),?\\s+${PLACE}${RANGE}\\b`, 'gi');

export function findReferences(text: string): Reference[] {
  const found: Reference[] = [];
  for (const match of text.matchAll(PATTERN)) {
    const [, name = '', c1, v1, c2, v2, end] = match;
    const book = findBook(name);
    const chapter = Number(c1 ?? c2);
    const from = Number(v1 ?? v2);
    const to = end ? Number(end) : from;
    if (book && chapter >= 1 && chapter <= book.chapters && from >= 1 && to >= from) {
      found.push({ book, chapter, from, to });
    }
  }
  return found;
}

export function spanishReference({ book, chapter, from, to }: Reference): string {
  return `${book.spanish} ${chapter}:${from}${to > from ? `-${to}` : ''}`;
}

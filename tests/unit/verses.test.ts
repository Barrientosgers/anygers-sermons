import { describe, expect, it } from 'vitest';
import { BOOKS } from '../../app/src/bible/books';
import { findReferences, type Reference } from '../../app/src/bible/references';
import { MAX_VERSES, verseText } from '../../app/src/bible/verses';

const look = (text: string) => verseText(findReferences(text)[0] as Reference);

describe('verseText', () => {
  it('returns the 1909 wording', async () => {
    expect((await look('John 3:16'))?.[0]).toMatch(/^Porque de tal manera amó Dios al mundo/);
  });
  it('hides the brackets around added words', async () => {
    expect((await look('Genesis 1:9'))?.[0]).toContain('que están debajo');
  });
  it('has every chapter of every book', async () => {
    for (const book of BOOKS) {
      const last = { book, chapter: book.chapters, from: 1, to: 1 };
      expect(await verseText(last), book.english).toHaveLength(1);
    }
  });
  it('shows nothing for a verse that does not exist', async () => {
    expect(await look('John 3:99')).toBeUndefined();
  });
  it('shortens very long readings', async () => {
    expect(await look('Psalm 119:1-40')).toHaveLength(MAX_VERSES);
  });
});

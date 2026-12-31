import { describe, expect, it } from 'vitest';
import { BOOKS } from '../../app/src/bible/books';
import { findReferences, spanishReference } from '../../app/src/bible/references';
import { correctBookNames, distance } from '../../app/src/pipeline/correct';

const refs = (text: string) => findReferences(text).map(spanishReference);

describe('books', () => {
  it('lists all 66 books and 1189 chapters', () => {
    expect(BOOKS).toHaveLength(66);
    expect(BOOKS.reduce((sum, book) => sum + book.chapters, 0)).toBe(1189);
  });
});

describe('findReferences', () => {
  it.each([
    ['Turn to John 3:16 with me', 'Juan 3:16'],
    ['John chapter 3 verse 16', 'Juan 3:16'],
    ['Romans 8, verses 28 to 30', 'Romanos 8:28-30'],
    ['First Corinthians 13:4-7', '1 Corintios 13:4-7'],
    ['2nd Timothy chapter 1 verse 7', '2 Timoteo 1:7'],
    ['Psalm 23:1', 'Salmos 23:1'],
    ['the book of 1 John 4:8', '1 Juan 4:8'],
  ])('%s', (text, expected) => expect(refs(text)).toEqual([expected]));

  it.each([
    'John was there at 3:16',
    'we have 3 verses to read',
    'John chapter 3',
    'John 40:1',
    'Corinthians 13:4',
    'Romans 8:30-28',
  ])('shows nothing for "%s"', (text) => expect(refs(text)).toEqual([]));
});

describe('correctBookNames', () => {
  it.each([
    ['Filipians chapter 4', 'Philippians chapter 4'],
    ['open to Effesians 2:8', 'open to Ephesians 2:8'],
    ['First Corintians chapter 13', 'First Corinthians chapter 13'],
    ['Habakuk 2:4', 'Habakkuk 2:4'],
    ['Galations chapter 5', 'Galatians chapter 5'],
  ])('%s', (heard, expected) => expect(correctBookNames(heard)).toBe(expected));

  it.each([
    'the Romanos family came',
    'read chapter 3 tonight',
    'we met at 3:16',
    'Psalm 23:1',
    'Mark chapter 2',
  ])('leaves "%s" alone', (text) => expect(correctBookNames(text)).toBe(text));

  it('counts letter changes', () => expect(distance('filipians', 'philippians')).toBe(3));
});

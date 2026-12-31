import { describe, expect, it } from 'vitest';
import { applyWords, loadWords, saveWords } from '../../app/src/glossary/words';

describe('applyWords', () => {
  const mine = [
    { right: 'Pastor Delgado' },
    { right: 'Siloam', heard: 'sigh loam' },
    { right: 'Grace' },
  ];
  it.each([
    ['today pastor delgato will speak', 'today Pastor Delgado will speak'],
    ['welcome to Sigh Loam this morning', 'welcome to Siloam this morning'],
    ['he met Nicodemis at night', 'he met Nicodemus at night'],
    ['King Nebuchadnezer was proud', 'King Nebuchadnezzar was proud'],
  ])('fixes "%s"', (heard, expected) => expect(applyWords(heard, mine)).toBe(expected));

  it.each([
    'the trade was fair and the grade was good',
    'one Pharisee stood up',
    'the Pharisees asked him',
    'a galley ship in Jerusalem',
    'my pastor was delighted',
  ])('leaves "%s" alone', (text) => expect(applyWords(text, mine)).toBe(text));

  it('treats symbols in a saved word as plain text', () => {
    expect(applyWords('a (test) here', [{ right: 'x', heard: '(test)' }])).toBe('a x here');
  });
});

describe('saved words', () => {
  it('are kept, and junk is ignored', () => {
    let value = '{"not":"a list"}';
    const store = () => ({
      getItem: () => value,
      setItem: (_: string, v: string) => void (value = v),
    });
    expect(loadWords(store)).toEqual([]);
    saveWords([{ right: 'Siloam' }], store);
    expect(loadWords(store)).toEqual([{ right: 'Siloam' }]);
  });
});

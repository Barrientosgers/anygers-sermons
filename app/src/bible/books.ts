// The 66 books: English name (as heard), Spanish name (as shown), number of chapters.
const LIST = `
Genesis|Génesis|50
Exodus|Éxodo|40
Leviticus|Levítico|27
Numbers|Números|36
Deuteronomy|Deuteronomio|34
Joshua|Josué|24
Judges|Jueces|21
Ruth|Rut|4
1 Samuel|1 Samuel|31
2 Samuel|2 Samuel|24
1 Kings|1 Reyes|22
2 Kings|2 Reyes|25
1 Chronicles|1 Crónicas|29
2 Chronicles|2 Crónicas|36
Ezra|Esdras|10
Nehemiah|Nehemías|13
Esther|Ester|10
Job|Job|42
Psalms|Salmos|150
Proverbs|Proverbios|31
Ecclesiastes|Eclesiastés|12
Song of Solomon|Cantares|8
Isaiah|Isaías|66
Jeremiah|Jeremías|52
Lamentations|Lamentaciones|5
Ezekiel|Ezequiel|48
Daniel|Daniel|12
Hosea|Oseas|14
Joel|Joel|3
Amos|Amós|9
Obadiah|Abdías|1
Jonah|Jonás|4
Micah|Miqueas|7
Nahum|Nahúm|3
Habakkuk|Habacuc|3
Zephaniah|Sofonías|3
Haggai|Hageo|2
Zechariah|Zacarías|14
Malachi|Malaquías|4
Matthew|Mateo|28
Mark|Marcos|16
Luke|Lucas|24
John|Juan|21
Acts|Hechos|28
Romans|Romanos|16
1 Corinthians|1 Corintios|16
2 Corinthians|2 Corintios|13
Galatians|Gálatas|6
Ephesians|Efesios|6
Philippians|Filipenses|4
Colossians|Colosenses|4
1 Thessalonians|1 Tesalonicenses|5
2 Thessalonians|2 Tesalonicenses|3
1 Timothy|1 Timoteo|6
2 Timothy|2 Timoteo|4
Titus|Tito|3
Philemon|Filemón|1
Hebrews|Hebreos|13
James|Santiago|5
1 Peter|1 Pedro|5
2 Peter|2 Pedro|3
1 John|1 Juan|5
2 John|2 Juan|1
3 John|3 Juan|1
Jude|Judas|1
Revelation|Apocalipsis|22`;

export interface Book {
  english: string;
  spanish: string;
  chapters: number;
}

export const BOOKS: readonly Book[] = LIST.trim()
  .split('\n')
  .map((line) => {
    const [english = '', spanish = '', chapters] = line.split('|');
    return { english, spanish, chapters: Number(chapters) };
  });

/** Other ways a book is said or written. */
const ALIASES: Record<string, string> = {
  psalm: 'Psalms',
  revelations: 'Revelation',
  'song of songs': 'Song of Solomon',
};

const ORDINALS: Record<string, string> = {
  first: '1',
  '1st': '1',
  second: '2',
  '2nd': '2',
  third: '3',
  '3rd': '3',
};

export function findBook(spoken: string): Book | undefined {
  const [head = '', ...rest] = spoken.toLowerCase().trim().split(/\s+/);
  const number = rest.length ? ORDINALS[head] : undefined;
  const name = [number ?? head, ...rest].join(' ');
  const wanted = (ALIASES[name] ?? name).toLowerCase();
  return BOOKS.find((book) => book.english.toLowerCase() === wanted);
}

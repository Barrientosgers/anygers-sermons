// A verse card with the Reina-Valera 1909 text, used live and in saved sermons.
import { spanishReference, type Reference } from '../bible/references';
import { verseText } from '../bible/verses';

/** Undefined when the verse does not exist: we show nothing rather than guess. */
export async function verseCard(reference: Reference): Promise<HTMLElement | undefined> {
  const verses = await verseText(reference).catch(() => undefined);
  if (!verses) return undefined;
  const card = document.createElement('aside');
  card.className = 'verse';
  const title = document.createElement('cite');
  title.textContent = `${spanishReference(reference)} (RV 1909)`;
  const text = document.createElement('blockquote');
  text.textContent = verses.join(' ');
  card.append(title, text);
  return card;
}

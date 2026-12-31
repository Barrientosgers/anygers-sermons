// "Mis sermones": the list by date, and one sermon's text.
import {
  deleteAllSermons,
  deleteSermon,
  getSermon,
  listSermons,
  type Sermon,
} from '../storage/sermons';
import { loadSettings, saveSettings } from '../storage/settings';
import { findReferences } from '../bible/references';
import { verseCard } from './verse-card';
import { MACHINE_TRANSLATION_LABEL } from './labels';

const when = (id: number) =>
  new Date(id).toLocaleString('es', { dateStyle: 'full', timeStyle: 'short' });

function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  text = '',
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function button(text: string, action: () => void): HTMLButtonElement {
  const node = element('button', text);
  node.type = 'button';
  node.addEventListener('click', action);
  return node;
}

export async function renderSermones(root: HTMLElement): Promise<void> {
  const settings = loadSettings();

  async function showList(): Promise<void> {
    const sermons = await listSermons(settings.keepWeeks);
    const back = element('a', 'Volver');
    back.href = './';
    back.className = 'back';
    root.replaceChildren(back, element('h1', 'Mis sermones'));
    if (!sermons.length) {
      root.append(element('p', 'Todavía no hay sermones guardados.'));
    }
    for (const sermon of sermons) {
      root.append(button(when(sermon.id), () => void show(sermon.id)));
    }

    const label = element('label', 'Borrar solos después de ');
    const choice = element('select');
    for (const [weeks, text] of [
      [0, 'nunca'],
      [4, '4 semanas'],
      [12, '12 semanas'],
      [26, '6 meses'],
    ] as const) {
      choice.append(new Option(text, String(weeks)));
    }
    choice.value = String(settings.keepWeeks);
    choice.addEventListener('change', () => {
      settings.keepWeeks = Number(choice.value);
      saveSettings(settings);
      void showList();
    });
    label.append(choice);
    root.append(label);
    root.append(
      element(
        'p',
        'El teléfono también puede borrarlos si pasa mucho tiempo sin usar la aplicación.',
      ),
    );
    if (sermons.length) {
      root.append(
        button('Borrar todos', () => {
          if (confirm('¿Borrar todos los sermones guardados?')) {
            void deleteAllSermons().then(showList);
          }
        }),
      );
    }
  }

  async function show(id: number): Promise<void> {
    const sermon: Sermon | undefined = await getSermon(id);
    if (!sermon) return showList();
    const text = element('div');
    let english = false;
    const toggle = button('Mostrar inglés', () => {
      english = !english;
      toggle.textContent = english ? 'Ocultar inglés' : 'Mostrar inglés';
      draw();
    });
    // Cards are prepared once, then placed under their sentence each time we redraw.
    const cards = await Promise.all(
      sermon.lines.map((line) => Promise.all(findReferences(line.english).map(verseCard))),
    );
    function draw(): void {
      text.replaceChildren(
        ...(sermon as Sermon).lines.flatMap((line, index) => {
          const main = element('p', line.spanish ?? line.english);
          main.lang = line.spanish === undefined ? 'en' : 'es';
          const shown: HTMLElement[] = [main];
          if (english && line.spanish !== undefined) {
            const original = element('p', line.english);
            original.lang = 'en';
            original.className = 'original';
            shown.push(original);
          }
          return [...shown, ...(cards[index] ?? []).filter((card) => card !== undefined)];
        }),
      );
    }
    draw();
    root.replaceChildren(
      button('Volver a la lista', () => void showList()),
      element('h1', when(sermon.id)),
      element('p', MACHINE_TRANSLATION_LABEL),
      toggle,
      text,
      button('Borrar este sermón', () => {
        if (confirm('¿Borrar este sermón?')) void deleteSermon(id).then(showList);
      }),
    );
    window.scrollTo(0, 0);
  }

  try {
    await showList();
  } catch {
    root.replaceChildren(element('p', 'No se pudieron abrir los sermones en este teléfono.'));
  }
}

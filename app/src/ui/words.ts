// "Palabras de la iglesia": add and remove words on this phone.
import { loadWords, saveWords, type Word } from '../glossary/words';

export function renderWords(root: HTMLElement): () => Word[] {
  root.innerHTML = `
    <h2>Palabras de la iglesia</h2>
    <p>Nombres o palabras que el teléfono escribe mal. Escríbalos en inglés.</p>
    <form>
      <label>Palabra correcta <input name="right" required maxlength="60" autocomplete="off" /></label>
      <label>El teléfono escribe (opcional) <input name="heard" maxlength="60" autocomplete="off" /></label>
      <button type="submit">Agregar</button>
    </form>
    <ul></ul>`;
  const form = root.querySelector('form') as HTMLFormElement;
  const list = root.querySelector('ul') as HTMLUListElement;
  let words = loadWords();

  function draw(): void {
    list.replaceChildren(
      ...words.map((word, index) => {
        const item = document.createElement('li');
        const text = document.createElement('span');
        text.textContent = word.heard ? `${word.heard} → ${word.right}` : word.right;
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.textContent = `Borrar ${word.right}`;
        remove.addEventListener('click', () => change(words.filter((_, i) => i !== index)));
        item.append(text, remove);
        return item;
      }),
    );
  }

  function change(next: Word[]): void {
    words = next;
    saveWords(words);
    draw();
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const right = String(data.get('right')).trim();
    const heard = String(data.get('heard')).trim();
    if (!right) return;
    change([...words, heard ? { right, heard } : { right }]);
    form.reset();
  });

  draw();
  return () => words;
}

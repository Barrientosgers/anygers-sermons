import { MACHINE_TRANSLATION_LABEL } from './labels';

// Placeholder home screen. The real "Empezar" button arrives with listening (Phase 1-2).
export function renderInicio(root: HTMLElement): void {
  const title = document.createElement('h1');
  title.textContent = "AnyGer's Sermons";
  const note = document.createElement('p');
  note.textContent = MACHINE_TRANSLATION_LABEL;
  root.replaceChildren(title, note);
}

// "En vivo": listen, split into sentences, translate, show big subtitles.
import { TranslationQueue, type Subtitle } from '../pipeline/queue';
import { Segmenter } from '../pipeline/segmenter';
import { NotConnected, WorkerTranslator } from '../pipeline/translator';
import { findRecognition, WebSpeechSource } from '../speech/web';
import { MACHINE_TRANSLATION_LABEL } from './labels';

const STATES = {
  listening: 'Escuchando…',
  restarting: 'Escuchando…',
  stopped: 'Detenido',
  failed: 'No se pudo escuchar. Revise el permiso del micrófono e intente otra vez.',
};

export function renderEnVivo(root: HTMLElement, workerUrl: string | undefined): void {
  root.innerHTML = `
    <h1>En vivo</h1>
    <button type="button">Empezar</button>
    <p role="status">Detenido</p>
    <p class="label"></p>
    <p class="notice" hidden></p>
    <label>Tamaño de la letra <input type="range" min="24" max="56" value="32" /></label>
    <div class="subtitles" aria-live="polite"></div>`;
  const find = <T extends Element>(selector: string) => root.querySelector<T>(selector) as T;
  const button = find<HTMLButtonElement>('button');
  const status = find<HTMLElement>('[role=status]');
  const notice = find<HTMLElement>('.notice');
  const slider = find<HTMLInputElement>('input');
  const subtitles = find<HTMLElement>('.subtitles');
  find<HTMLElement>('.label').textContent = MACHINE_TRANSLATION_LABEL;

  const resize = () => subtitles.style.setProperty('--subtitle-size', `${slider.value}px`);
  slider.addEventListener('input', resize);
  resize();

  function show({ english, spanish }: Subtitle): void {
    const line = document.createElement('p');
    line.textContent = spanish ?? english;
    line.lang = spanish === undefined ? 'en' : 'es';
    subtitles.append(line);
    line.scrollIntoView({ block: 'end' });
  }

  const queue = new TranslationQueue(
    workerUrl ? new WorkerTranslator(workerUrl) : new NotConnected(),
    show,
    (paused) => {
      notice.hidden = !paused;
      notice.textContent = workerUrl
        ? 'Traducción en pausa. Se muestra el texto en inglés.'
        : 'La traducción aún no está conectada. Se muestra el texto en inglés.';
    },
  );
  const segmenter = new Segmenter((sentence) => queue.push(sentence));

  let listening = false;
  let wakeLock: WakeLockSentinel | undefined;

  async function keepAwake(): Promise<void> {
    try {
      wakeLock = await navigator.wakeLock?.request('screen');
      if (!listening) await wakeLock?.release();
    } catch {
      // Refused (for example low battery). Listening still works while the screen is on.
    }
  }

  function setListening(value: boolean): void {
    listening = value;
    button.textContent = value ? 'Detener' : 'Empezar';
    if (value) void keepAwake();
    else {
      void wakeLock?.release();
      segmenter.flush();
    }
  }

  const Recognizer = findRecognition(window);
  const source =
    Recognizer &&
    new WebSpeechSource(Recognizer, {
      interim: () => {},
      final: (text) => segmenter.add(text),
      state: (state) => {
        status.textContent = STATES[state];
        if (state === 'failed') setListening(false);
      },
      log: () => {},
    });
  if (!source) {
    button.disabled = true;
    status.textContent = 'Este navegador no puede convertir voz en texto.';
  }

  button.addEventListener('click', () => {
    if (!source) return;
    const next = !listening;
    setListening(next);
    if (next) source.start();
    else source.stop();
  });
  document.addEventListener('visibilitychange', () => {
    if (listening && document.visibilityState === 'visible') void keepAwake();
  });
}

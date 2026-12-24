// Phase 1 feasibility page: can this phone listen and speak at the same time?
// Temporary; the real screens come later.
import type { SpeechEvents } from '../speech/source';
import { findRecognition, WebSpeechSource } from '../speech/web';
import { pickSpanishVoice } from '../voice/pick';
import { WebVoice } from '../voice/web';

const SENTENCE =
  'Esta es una prueba de voz en español. Mientras escucha estas palabras, ' +
  'el teléfono debe seguir oyendo al pastor sin detenerse.';

const STATES = {
  listening: 'Escuchando…',
  restarting: 'Reiniciando…',
  stopped: 'Detenido',
  failed: 'No se pudo escuchar. Revise el informe.',
};

function add<K extends keyof HTMLElementTagNameMap>(
  parent: HTMLElement,
  tag: K,
  text = '',
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  element.textContent = text;
  parent.append(element);
  return element;
}

export function renderPrueba(root: HTMLElement): void {
  root.replaceChildren();
  add(root, 'h1', 'Prueba del teléfono');
  const toggle = add(root, 'button', 'Empezar');
  const speak = add(root, 'button', 'Decir frase en español');
  const status = add(root, 'p', STATES.stopped);
  status.setAttribute('role', 'status');
  add(root, 'h2', 'Texto en inglés');
  const transcript = add(root, 'div');
  transcript.className = 'transcript';
  const interim = add(root, 'p');
  interim.className = 'interim';
  add(root, 'h2', 'Informe');
  const copy = add(root, 'button', 'Copiar informe');
  const report = add(root, 'pre');

  const startedAt = Date.now();
  const lines: string[] = [];
  const counts = { results: 0, resultsWhileSpeaking: 0, restarts: 0 };
  let speaking = false;
  let listening = false;
  let wakeLock: WakeLockSentinel | undefined;

  // The report holds events and counts only, never what was said.
  function draw(): void {
    const installed = matchMedia('(display-mode: standalone)').matches;
    const voices = 'speechSynthesis' in window ? speechSynthesis.getVoices() : [];
    const voice = pickSpanishVoice(voices);
    report.textContent = [
      `browser: ${navigator.userAgent}`,
      `opened from home screen: ${installed ? 'yes' : 'no'}`,
      `speech recognition: ${findRecognition(window) ? 'yes' : 'NO'}`,
      `spanish voice: ${voice ? `${voice.name} (${voice.lang})` : 'none listed'}`,
      `results: ${counts.results}, while speaking: ${counts.resultsWhileSpeaking}`,
      `restarts: ${counts.restarts}`,
      ...lines,
    ].join('\n');
  }

  function log(message: string): void {
    lines.push(`${((Date.now() - startedAt) / 1000).toFixed(1)}s ${message}`);
    if (lines.length > 200) lines.shift();
    draw();
  }

  function count(): void {
    counts.results++;
    if (speaking) counts.resultsWhileSpeaking++;
    draw();
  }

  // Wake Lock keeps the screen on. The browser drops it when the page is hidden.
  async function keepAwake(): Promise<void> {
    if (!('wakeLock' in navigator)) return log('wake lock: not supported');
    try {
      wakeLock = await navigator.wakeLock.request('screen');
      log('wake lock: on');
      if (!listening) await wakeLock.release();
    } catch (error) {
      log(`wake lock: refused (${error instanceof Error ? error.name : 'unknown'})`);
    }
  }

  function setListening(value: boolean): void {
    listening = value;
    toggle.textContent = value ? 'Detener' : 'Empezar';
    if (!value) void wakeLock?.release();
  }

  const events: SpeechEvents = {
    interim(text) {
      interim.textContent = text;
      if (text) count();
    },
    final(text) {
      add(transcript, 'p', text);
      count();
    },
    state(state) {
      status.textContent = STATES[state];
      if (state === 'restarting') counts.restarts++;
      if (state === 'failed') setListening(false);
      draw();
    },
    log,
  };

  const Recognizer = findRecognition(window);
  const source = Recognizer && new WebSpeechSource(Recognizer, events);
  if (!source) {
    toggle.disabled = true;
    status.textContent = 'Este navegador no puede convertir voz en texto.';
  }

  toggle.addEventListener('click', () => {
    if (!source) return;
    if (listening) {
      setListening(false);
      source.stop();
    } else {
      setListening(true);
      source.start();
      void keepAwake();
    }
  });

  if ('speechSynthesis' in window) {
    const voice = new WebVoice();
    speechSynthesis.addEventListener?.('voiceschanged', draw);
    speak.addEventListener('click', () => {
      voice.stop();
      voice.speak(SENTENCE, {
        start: () => {
          speaking = true;
          log('voice started');
        },
        end: () => {
          speaking = false;
          log('voice ended');
        },
        error: (reason) => {
          speaking = false;
          log(`voice error: ${reason}`);
        },
      });
    });
  } else speak.disabled = true;

  document.addEventListener('visibilitychange', () => {
    log(`page ${document.visibilityState}`);
    if (listening && document.visibilityState === 'visible') void keepAwake();
  });

  copy.addEventListener('click', () => {
    navigator.clipboard.writeText(report.textContent ?? '').then(
      () => (copy.textContent = 'Copiado'),
      () => (copy.textContent = 'No se pudo copiar: seleccione el texto'),
    );
  });

  draw();
}

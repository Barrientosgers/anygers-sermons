// "En vivo": listen, split into sentences, translate, show big subtitles.
import { TranslationQueue, type Subtitle } from '../pipeline/queue';
import { Segmenter } from '../pipeline/segmenter';
import { NotConnected, WorkerTranslator } from '../pipeline/translator';
import { findRecognition, WebSpeechSource } from '../speech/web';
import { Speaker } from '../voice/speaker';
import { WebVoice } from '../voice/web';
import { MACHINE_TRANSLATION_LABEL } from './labels';
import { pickSpanishVoice } from '../voice/pick';

const STATES = {
  listening: 'Escuchando…',
  restarting: 'Escuchando…',
  stopped: 'Detenido',
  failed: 'No se pudo escuchar. Revise el permiso del micrófono e intente otra vez.',
};

export function renderEnVivo(root: HTMLElement, workerUrl: string | undefined): void {
  root.innerHTML = `
    <h1>En vivo</h1>
    <button type="button" class="start">Empezar</button>
    <button type="button" class="listen" aria-pressed="false">Escuchar en español</button>
    <p class="tip" hidden>Póngase los audífonos.</p>
    <p role="status">Detenido</p>
    <p class="label"></p>
    <p class="notice" hidden></p>
    <label>Voz <select></select></label>
    <label>Velocidad de la voz <input type="range" class="speed" min="0.8" max="1.3" step="0.05" value="1" /></label>
    <label>Tamaño de la letra <input type="range" class="size" min="24" max="56" value="32" /></label>
    <div class="subtitles" aria-live="polite"></div>`;
  const find = <T extends Element>(selector: string) => root.querySelector<T>(selector) as T;
  const button = find<HTMLButtonElement>('.start');
  const status = find<HTMLElement>('[role=status]');
  const notice = find<HTMLElement>('.notice');
  const slider = find<HTMLInputElement>('.size');
  const subtitles = find<HTMLElement>('.subtitles');
  find<HTMLElement>('.label').textContent = MACHINE_TRANSLATION_LABEL;

  const resize = () => subtitles.style.setProperty('--subtitle-size', `${slider.value}px`);
  slider.addEventListener('input', resize);
  resize();

  const listen = find<HTMLButtonElement>('.listen');
  const tip = find<HTMLElement>('.tip');
  const voiceList = find<HTMLSelectElement>('select');
  const speed = find<HTMLInputElement>('.speed');
  const canSpeak = 'speechSynthesis' in window;
  const speaker = canSpeak
    ? new Speaker(new WebVoice(), () => ({
        rate: Number(speed.value),
        voiceName: voiceList.value,
      }))
    : undefined;

  // The voice list often arrives after the page has loaded.
  function listVoices(): void {
    const chosen = voiceList.value;
    const spanish = speechSynthesis.getVoices().filter((voice) => /^es\b/i.test(voice.lang));
    const preferred = pickSpanishVoice(spanish)?.name;
    voiceList.replaceChildren(
      ...spanish.map((voice) => new Option(`${voice.name} (${voice.lang})`, voice.name)),
    );
    const wanted = spanish.some((voice) => voice.name === chosen) ? chosen : preferred;
    if (wanted) voiceList.value = wanted;
  }
  if (canSpeak) {
    listVoices();
    speechSynthesis.addEventListener?.('voiceschanged', listVoices);
  } else listen.disabled = true;

  listen.addEventListener('click', () => {
    if (!speaker) return;
    const on = listen.getAttribute('aria-pressed') !== 'true';
    listen.setAttribute('aria-pressed', String(on));
    listen.textContent = on ? 'Silenciar la voz' : 'Escuchar en español';
    tip.hidden = !on;
    if (on) speaker.enable('Voz activada.');
    else speaker.disable();
  });

  function show({ english, spanish }: Subtitle): void {
    const line = document.createElement('p');
    line.textContent = spanish ?? english;
    line.lang = spanish === undefined ? 'en' : 'es';
    subtitles.append(line);
    line.scrollIntoView({ block: 'end' });
    // English fallbacks are shown but never read by the Spanish voice.
    if (spanish !== undefined) speaker?.say(spanish);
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

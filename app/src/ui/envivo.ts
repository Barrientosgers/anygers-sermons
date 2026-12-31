// "En vivo": listen, split into sentences, translate, show big subtitles.
import { TranslationQueue, type Subtitle } from '../pipeline/queue';
import { correctBookNames } from '../pipeline/correct';
import { Segmenter } from '../pipeline/segmenter';
import { NotConnected, WorkerTranslator } from '../pipeline/translator';
import { findReferences, spanishReference, type Reference } from '../bible/references';
import { verseCard } from './verse-card';
import { applyWords } from '../glossary/words';
import { renderWords } from './words';
import { saveSermon, type Sermon } from '../storage/sermons';
import { loadSettings, saveSettings } from '../storage/settings';
import { findRecognition, WebSpeechSource } from '../speech/web';
import { Speaker } from '../voice/speaker';
import { WebVoice } from '../voice/web';
import { MACHINE_TRANSLATION_LABEL } from './labels';
import { pickSpanishVoice } from '../voice/pick';
import { icon } from './icons';

const STATES = {
  listening: 'Escuchando…',
  restarting: 'Escuchando…',
  stopped: '',
  failed: 'No se pudo escuchar. Revise el permiso del micrófono e intente otra vez.',
};

export function renderEnVivo(root: HTMLElement, workerUrl: string | undefined): void {
  root.innerHTML = `
    <div class="shell">
      <header class="hero"><p><img src="./icon.svg" alt="" width="40" height="40" />AnyGer's Sermons</p><h1>El sermón,<br />en español</h1></header>
      <div class="top">
        <p role="status"></p>
        <button type="button" class="gear" aria-label="Ajustes">${icon('gear')}</button>
      </div>
      <section class="panel" hidden>
        <h2>Ajustes</h2>
        <label>Voz <select></select></label>
        <label>Velocidad de la voz <input type="range" class="speed" min="0.8" max="1.3" step="0.05" /></label>
        <label>Tamaño de la letra <input type="range" class="size" min="24" max="56" /></label>
        <section class="words"></section>
        <p><a href="./privacidad.html">Privacidad</a></p>
        <button type="button" class="close">Cerrar ajustes</button>
      </section>
      <main class="stage">
        <p class="notice" hidden></p>
        <div class="subtitles" aria-live="polite"></div>
      </main>
      <div class="dock">
        <button type="button" class="start">${icon('mic')}${icon('stop')}<span>Empezar</span></button>
        <button type="button" class="listen"></button>
        <p class="tip">${icon('phones')}Póngase los audífonos.</p>
        <p class="mic">Necesitamos el micrófono para escuchar al pastor.</p>
        <p class="awake" hidden>Toque la pantalla de vez en cuando para que no se apague.</p>
      </div>
      <p class="label"></p>
      <nav class="saved">
        <a href="./ayuda.html">${icon('help')}Ayuda</a>
        <a href="./sermones.html">${icon('book')}Mis sermones</a>
        <button type="button" class="open-settings">${icon('gear')}Ajustes</button>
      </nav>
    </div>`;
  const find = <T extends Element>(selector: string) => root.querySelector<T>(selector) as T;
  const button = find<HTMLButtonElement>('.start');
  const buttonText = find<HTMLElement>('.start span');
  const shell = find<HTMLElement>('.shell');
  const panel = find<HTMLElement>('.panel');
  const showSettings = (open: boolean) => {
    panel.hidden = !open;
    shell.classList.toggle('settings-open', open);
  };
  find<HTMLElement>('.gear').addEventListener('click', () => showSettings(Boolean(panel.hidden)));
  find<HTMLElement>('.open-settings').addEventListener('click', () =>
    showSettings(Boolean(panel.hidden)),
  );
  find<HTMLElement>('.close').addEventListener('click', () => showSettings(false));
  const status = find<HTMLElement>('[role=status]');
  const notice = find<HTMLElement>('.notice');
  const slider = find<HTMLInputElement>('.size');
  const subtitles = find<HTMLElement>('.subtitles');
  find<HTMLElement>('.label').textContent = MACHINE_TRANSLATION_LABEL;

  const words = renderWords(find<HTMLElement>('.words'));
  const resize = () => subtitles.style.setProperty('--subtitle-size', `${slider.value}px`);
  const settings = loadSettings();
  slider.value = String(settings.size);
  slider.addEventListener('input', () => {
    resize();
    settings.size = Number(slider.value);
    saveSettings(settings);
  });
  resize();

  const listen = find<HTMLButtonElement>('.listen');
  const tip = find<HTMLElement>('.tip');
  const voiceList = find<HTMLSelectElement>('select');
  const speed = find<HTMLInputElement>('.speed');
  speed.value = String(settings.rate);
  speed.addEventListener('input', () => {
    settings.rate = Number(speed.value);
    saveSettings(settings);
  });
  voiceList.addEventListener('change', () => {
    settings.voiceName = voiceList.value;
    saveSettings(settings);
  });
  const canSpeak = 'speechSynthesis' in window;
  const speaker = canSpeak
    ? new Speaker(new WebVoice(), () => ({
        rate: Number(speed.value),
        voiceName: voiceList.value,
      }))
    : undefined;

  // The voice list often arrives after the page has loaded.
  function listVoices(): void {
    const chosen = settings.voiceName;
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

  function showVoiceChoice(): void {
    listen.setAttribute('aria-pressed', String(settings.speak));
    listen.innerHTML = settings.speak
      ? `${icon('sound')}<span>Voz activada</span>`
      : `${icon('mute')}<span>Voz apagada</span>`;
    tip.hidden = !settings.speak;
  }
  showVoiceChoice();
  listen.addEventListener('click', () => {
    if (!speaker) return;
    settings.speak = !settings.speak;
    saveSettings(settings);
    showVoiceChoice();
    if (settings.speak) speaker.enable('Voz activada.');
    else speaker.disable();
  });

  // One sermon is one Empezar-to-Detener session; it is saved as each sentence arrives.
  let sermon: Sermon | undefined;
  function keep(subtitle: Subtitle): void {
    if (!sermon) return;
    sermon.lines.push(subtitle);
    saveSermon(sermon).catch(() => {
      // Storage blocked or full: live subtitles keep working.
    });
  }

  let lastCard = '';
  async function showVerse(reference: Reference, after: Element): Promise<void> {
    const name = spanishReference(reference);
    if (name === lastCard) return;
    lastCard = name;
    const card = await verseCard(reference);
    if (!card) return;
    after.after(card);
    card.scrollIntoView({ block: 'nearest' });
  }

  function show(subtitle: Subtitle): void {
    const { english, spanish } = subtitle;
    keep(subtitle);
    const line = document.createElement('p');
    line.textContent = spanish ?? english;
    line.lang = spanish === undefined ? 'en' : 'es';
    subtitles.append(line);
    shell.classList.add('live');
    line.scrollIntoView({ block: 'end' });
    for (const reference of findReferences(english)) void showVerse(reference, line);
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
  const segmenter = new Segmenter((sentence) =>
    queue.push(correctBookNames(applyWords(sentence, words()))),
  );

  let listening = false;
  let wakeLock: WakeLockSentinel | undefined;

  async function keepAwake(): Promise<void> {
    // Unsupported or refused (for example low battery): ask the user to keep the screen on.
    const tip = find<HTMLElement>('.awake');
    try {
      wakeLock = await navigator.wakeLock?.request('screen');
      tip.hidden = Boolean(wakeLock);
      if (!listening) await wakeLock?.release();
    } catch {
      tip.hidden = false;
    }
  }

  function setListening(value: boolean): void {
    listening = value;
    // Leaving the page would stop listening, so the link is hidden meanwhile.
    find<HTMLElement>('.saved').hidden = value;
    find<HTMLElement>('.mic').hidden = value;
    if (!value) find<HTMLElement>('.awake').hidden = true;
    buttonText.textContent = value ? 'Detener' : 'Empezar';
    shell.classList.toggle('on', value);
    // The subtitle layout stays after stopping, so the last sentences remain readable.
    shell.classList.toggle('live', value || subtitles.childElementCount > 0);
    if (value) showSettings(false);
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
    // The voice is started by this same tap: iPhones only allow speech that a tap has started.
    if (next) {
      sermon = { id: Date.now(), lines: [] };
      // Asks the browser not to clear the saved sermons when space is low.
      void navigator.storage?.persist?.();
      if (settings.speak) speaker?.enable('Voz activada.');
      source.start();
    } else {
      source.stop();
      speaker?.disable();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (listening && document.visibilityState === 'visible') void keepAwake();
  });
}

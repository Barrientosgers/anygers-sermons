/** Latin American variants first, then any Spanish. Some phones write es_US instead of es-US. */
const PREFERRED = ['es-us', 'es-mx', 'es-419'];

export function pickSpanishVoice<T extends { lang: string }>(voices: readonly T[]): T | undefined {
  const lang = (voice: T) => voice.lang.toLowerCase().replace('_', '-');
  for (const wanted of PREFERRED) {
    const match = voices.find((voice) => lang(voice) === wanted);
    if (match) return match;
  }
  return voices.find((voice) => lang(voice).split('-')[0] === 'es');
}

import { describe, expect, it } from 'vitest';
import { pickSpanishVoice } from '../../app/src/voice/pick';

const voices = (...langs: string[]) => langs.map((lang) => ({ lang }));

describe('pickSpanishVoice', () => {
  it('prefers Latin American Spanish over Spain', () => {
    expect(pickSpanishVoice(voices('en-US', 'es-ES', 'es-MX'))?.lang).toBe('es-MX');
  });
  it('accepts underscores', () => {
    expect(pickSpanishVoice(voices('es-ES', 'es_US'))?.lang).toBe('es_US');
  });
  it('falls back to any Spanish voice, or none', () => {
    expect(pickSpanishVoice(voices('es-ES'))?.lang).toBe('es-ES');
    expect(pickSpanishVoice(voices('en-US', 'fr-FR'))).toBeUndefined();
  });
});

import { describe, expect, it } from 'vitest';
import { AI_SUMMARY_LABEL, MACHINE_TRANSLATION_LABEL } from '../../app/src/ui/labels';

describe('honesty labels', () => {
  it('match the wording in the spec', () => {
    expect(MACHINE_TRANSLATION_LABEL).toBe('Traducción automática: puede tener errores.');
    expect(AI_SUMMARY_LABEL).toBe('Resumen hecho con IA a partir del sermón.');
  });
});

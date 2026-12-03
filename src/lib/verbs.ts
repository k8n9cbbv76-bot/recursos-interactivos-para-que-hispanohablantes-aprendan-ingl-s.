import type { Level } from './levels';

export interface IrregularVerb {
  base: string;
  past: string[];
  participle: string[];
  /** Traducción al español. */
  es: string;
  level: Level;
  /** Aclaración opcional (uso, pronunciación, inglés americano…). */
  note?: string;
}

/**
 * Patrones de formación, útiles para estudiar los verbos por grupos:
 *  AAA → las tres formas iguales (cut, cut, cut)
 *  ABB → pasado y participio iguales (buy, bought, bought)
 *  ABA → infinitivo y participio iguales (come, came, come)
 *  ABC → las tres distintas (write, wrote, written)
 */
export type VerbPattern = 'AAA' | 'ABB' | 'ABA' | 'ABC';

export const PATTERN_LABELS: Record<VerbPattern, string> = {
  AAA: 'Las tres formas iguales',
  ABB: 'Pasado y participio iguales',
  ABA: 'Infinitivo y participio iguales',
  ABC: 'Las tres formas distintas',
};

export function verbPattern(v: Pick<IrregularVerb, 'base' | 'past' | 'participle'>): VerbPattern {
  const a = v.base;
  const b = v.past[0];
  const c = v.participle[0];
  if (a === b && b === c) return 'AAA';
  if (b === c) return 'ABB';
  if (a === c) return 'ABA';
  return 'ABC';
}

/** «learnt / learned» */
export function formatForms(forms: readonly string[]): string {
  return forms.join(' / ');
}

/** Texto para leer en voz alta las tres formas: «begin, began, begun». */
export function spokenForms(v: IrregularVerb): string {
  return [v.base, v.past[0], v.participle[0]].join(', ');
}

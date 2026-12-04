/**
 * Fichas imprimibles: convierte los datos de la web en hojas de ejercicios con sus soluciones.
 * Lógica pura. El orden «aleatorio» usa una semilla fija por ficha, así que la misma ficha
 * sale igual en cada impresión (útil para un profesor que la reparte varias veces).
 */
import type { FalseFriend } from './false-friends';
import { gapSentence, type PhrasalVerb } from './phrasal-verbs';
import { sample, seededRng, shuffle } from './random';
import { formatForms, type IrregularVerb } from './verbs';

/** Número estable a partir de un texto (para usarlo como semilla). */
export function hashSeed(text: string): number {
  let h = 2166136261;
  for (const ch of text) {
    h ^= ch.codePointAt(0)!;
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export const BLANK = '__________';

/* ------------------------------ Verbos ----------------------------------- */

export interface VerbRow {
  base: string;
  es: string;
  past: string;
  participle: string;
}

/** Tabla de verbos: se da el infinitivo y la traducción; hay que escribir pasado y participio. */
export function verbWorksheet(verbs: readonly IrregularVerb[], seed: string, size = 20): VerbRow[] {
  return sample(verbs, Math.min(size, verbs.length), seededRng(hashSeed(seed)))
    .map((v) => ({
      base: v.base,
      es: v.es,
      past: formatForms(v.past),
      participle: formatForms(v.participle),
    }))
    .sort((a, b) => a.base.localeCompare(b.base));
}

/* --------------------------- False friends ------------------------------- */

export interface MatchingSheet {
  /** Palabras en inglés, numeradas en este orden. */
  left: string[];
  /** Significados en español, con letras (a, b, c…) en este orden. */
  right: string[];
  /** Para cada palabra de `left`, la letra correcta. */
  answers: string[];
}

export const letter = (i: number) => String.fromCharCode(97 + i);

/** Relacionar cada false friend con su significado real. */
export function matchingWorksheet(
  items: readonly FalseFriend[],
  seed: string,
  size = 12,
): MatchingSheet {
  const rng = seededRng(hashSeed(seed));
  const chosen = sample(items, Math.min(size, items.length), rng);
  const right = shuffle(
    chosen.map((f) => f.meaning),
    rng,
  );
  return {
    left: chosen.map((f) => f.en),
    right,
    answers: chosen.map((f) => letter(right.indexOf(f.meaning))),
  };
}

/* --------------------------- Phrasal verbs ------------------------------- */

export interface PhrasalGapItem {
  sentence: string;
  answer: string;
  meaning: string;
}

/** Frases con hueco para la partícula y un banco de partículas (sin repetir, en orden alfabético). */
export function phrasalWorksheet(
  verbs: readonly PhrasalVerb[],
  seed: string,
  size = 15,
): { items: PhrasalGapItem[]; bank: string[] } {
  const usable = verbs.filter((v) => gapSentence(v) !== null);
  const items = sample(usable, Math.min(size, usable.length), seededRng(hashSeed(seed))).map(
    (v) => ({ sentence: gapSentence(v)!, answer: v.particle, meaning: v.meaning }),
  );
  return { items, bank: [...new Set(items.map((i) => i.answer))].sort() };
}

/* ---------------------- Gramática y Cambridge ---------------------------- */

interface GapLike {
  type: 'gap';
  prompt: string;
  answers: string[];
  context?: string;
  keyword?: string;
}
interface ChoiceLike {
  type: 'choice';
  prompt: string;
  options: string[];
  answer: string;
}

export interface PrintItem {
  /** Frase con el hueco ya dibujado. */
  text: string;
  /** Frase original (transformaciones de Cambridge). */
  context?: string;
  keyword?: string;
  /** Opciones con su letra: «a) keep». */
  options?: string[];
  /** Solución tal como se imprime: «keep (a)» o «since». */
  solution: string;
}

/** Convierte las preguntas de un ejercicio de la web en preguntas para imprimir. */
export function printItems(items: readonly (GapLike | ChoiceLike)[]): PrintItem[] {
  return items.map((item) => {
    const text = item.prompt.replace('___', BLANK);
    if (item.type === 'choice') {
      const i = item.options.indexOf(item.answer);
      return {
        text,
        options: item.options.map((o, j) => `${letter(j)}) ${o}`),
        solution: `${letter(i)}) ${item.answer}`,
      };
    }
    return {
      text,
      context: item.context,
      keyword: item.keyword,
      solution: item.answers.join(' / '),
    };
  });
}

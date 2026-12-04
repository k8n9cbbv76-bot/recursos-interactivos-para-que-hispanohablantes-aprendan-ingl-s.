/**
 * Ejercicio de pares mínimos: se oye (o se lee en IPA) una palabra y hay que elegir
 * cuál de las dos del par era. Lógica pura, sin DOM.
 */
import { sample, type Rng } from './random';

export interface PairWord {
  word: string;
  ipa: string;
}
export interface MinimalPair {
  a: PairWord;
  b: PairWord;
}
export interface Contrast {
  id: string;
  label: string;
  name: string;
  tip: string;
  pairs: MinimalPair[];
}

export interface PairQuestion {
  contrastId: string;
  /** Las dos opciones, en orden aleatorio. */
  options: [PairWord, PairWord];
  /** La palabra que suena (una de las dos opciones). */
  target: PairWord;
}

export const ROUND_SIZE = 10;

/**
 * Prepara una ronda: elige pares al azar (de un contraste o de todos) y, en cada uno,
 * la palabra que sonará y el orden de los botones.
 */
export function buildRound(
  contrasts: readonly Contrast[],
  contrastId: string | 'all',
  rng: Rng = Math.random,
  size = ROUND_SIZE,
): PairQuestion[] {
  const pool = contrasts
    .filter((c) => contrastId === 'all' || c.id === contrastId)
    .flatMap((c) => c.pairs.map((pair) => ({ contrastId: c.id, pair })));
  return sample(pool, Math.min(size, pool.length), rng).map(({ contrastId, pair }) => {
    const target = rng() < 0.5 ? pair.a : pair.b;
    const options: [PairWord, PairWord] = rng() < 0.5 ? [pair.a, pair.b] : [pair.b, pair.a];
    return { contrastId, options, target };
  });
}

/** Mensaje final según los aciertos. */
export function roundMessage(correct: number, total: number): string {
  const pct = total ? correct / total : 0;
  if (pct === 1) return '¡Oído de nativo! Prueba con otro contraste.';
  if (pct >= 0.7) return 'Muy bien: distingues la mayoría de los sonidos.';
  if (pct >= 0.5) return 'Vas por buen camino. Escucha otra vez los que has fallado.';
  return 'Estos sonidos cuestan al principio. Lee el consejo y vuelve a intentarlo.';
}

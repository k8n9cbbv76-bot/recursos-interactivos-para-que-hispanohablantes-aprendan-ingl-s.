/**
 * Corrección de respuestas escritas.
 * Es tolerante con mayúsculas, espacios y apóstrofos tipográficos, acepta cualquiera de
 * las formas válidas (p. ej. «learnt» o «learned») y detecta las erratas de una sola letra.
 */

export type AnswerResult = 'correct' | 'almost' | 'wrong';

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

/** Número mínimo de cambios de una letra para pasar de una palabra a otra. */
export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const curr = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j]! + 1, curr[j - 1]! + 1, prev[j - 1]! + cost);
    }
    prev = curr;
  }
  return prev[b.length]!;
}

/**
 * Comprueba una respuesta frente a la lista de formas aceptadas.
 * Se puede escribir una forma o varias separadas por «/», «,» u «or» (p. ej. «was/were»):
 * todas las escritas deben ser válidas.
 */
export function checkAnswer(input: string, accepted: readonly string[]): AnswerResult {
  const valid = accepted.map(normalize);
  const parts = normalize(input)
    .split(/\s*(?:\/|,|\bor\b)\s*/)
    .filter(Boolean);
  if (parts.length === 0) return 'wrong';
  if (parts.every((p) => valid.includes(p))) return 'correct';
  // «Casi»: una sola forma escrita, a una letra de distancia de una válida (palabras de 4+ letras).
  if (parts.length === 1 && valid.some((v) => v.length >= 4 && levenshtein(parts[0]!, v) === 1)) {
    return 'almost';
  }
  return 'wrong';
}

export interface WordEntry {
  word: string;
  ipa: string;
  type: string;
  meaning: string;
  example: string;
  exampleEs: string;
  level: string;
}

const MS_PER_DAY = 86_400_000;

/**
 * Número de días transcurridos desde el 1-1-1970 según la fecha LOCAL del usuario,
 * para que la palabra cambie a medianoche en su zona horaria.
 */
export function localDayNumber(date: Date): number {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY);
}

/** Devuelve la palabra que corresponde a una fecha. Todos ven la misma palabra el mismo día. */
export function pickWordOfTheDay<T>(words: readonly T[], date: Date = new Date()): T {
  if (words.length === 0) throw new Error('La lista de palabras está vacía');
  const index = ((localDayNumber(date) % words.length) + words.length) % words.length;
  return words[index]!;
}

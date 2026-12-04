import type { Level } from './levels';
import { sample, shuffle, type Rng } from './random';

export interface FalseFriend {
  id: string;
  /** Palabra en inglés. */
  en: string;
  /** Palabra española a la que se parece (la trampa). */
  looksLike: string;
  /** Lo que significa de verdad. */
  meaning: string;
  /** Cómo se dice en inglés la palabra española que parece. */
  toSay: string;
  example: string;
  exampleEs: string;
  level: Level;
}

export type QuestionKind = 'meaning' | 'translate';

export interface QuizQuestion {
  id: string;
  kind: QuestionKind;
  prompt: string;
  /** Palabra destacada del enunciado y su idioma. */
  word: string;
  wordLang: 'en' | 'es';
  options: string[];
  answer: string;
  /** La opción trampa (el falso amigo), para explicar el error si se elige. */
  trap: string;
  item: FalseFriend;
}

/**
 * Crea una pregunta de opción múltiple con 4 opciones: la correcta, la trampa del falso
 * amigo y dos distractores sacados de otros elementos.
 *  - «meaning»: ¿Qué significa «actually»?  → en realidad / actualmente (trampa) / …
 *  - «translate»: ¿Cómo se dice «actualmente»? → currently, nowadays / actually (trampa) / …
 */
export function buildQuestion(
  item: FalseFriend,
  all: readonly FalseFriend[],
  kind: QuestionKind,
  rng: Rng = Math.random,
): QuizQuestion {
  const isMeaning = kind === 'meaning';
  const answer = isMeaning ? item.meaning : item.toSay;
  const trap = isMeaning ? item.looksLike : item.en;
  const pool = all
    .filter((o) => o.id !== item.id)
    .map((o) => (isMeaning ? o.meaning : o.toSay))
    .filter((text) => text !== answer && text !== trap);
  const distractors = sample([...new Set(pool)], 2, rng);
  return {
    id: item.id,
    kind,
    prompt: isMeaning ? '¿Qué significa en inglés…' : '¿Cómo se dice en inglés…',
    word: isMeaning ? item.en : item.looksLike,
    wordLang: isMeaning ? 'en' : 'es',
    options: shuffle([answer, trap, ...distractors], rng),
    answer,
    trap,
    item,
  };
}

/**
 * Crea un quiz de `size` preguntas, alternando los dos tipos.
 * Los elementos de `priorityIds` (por ejemplo, los que fallaste) entran primero.
 * `distractorPool` es la lista de la que salen las opciones incorrectas (por defecto, `items`).
 */
export function buildQuiz(
  items: readonly FalseFriend[],
  size: number,
  rng: Rng = Math.random,
  priorityIds: readonly string[] = [],
  distractorPool: readonly FalseFriend[] = items,
): QuizQuestion[] {
  const priority = shuffle(
    items.filter((i) => priorityIds.includes(i.id)),
    rng,
  );
  const others = shuffle(
    items.filter((i) => !priorityIds.includes(i.id)),
    rng,
  );
  return [...priority, ...others]
    .slice(0, size)
    .map((item, i) =>
      buildQuestion(item, distractorPool, i % 2 === 0 ? 'meaning' : 'translate', rng),
    );
}

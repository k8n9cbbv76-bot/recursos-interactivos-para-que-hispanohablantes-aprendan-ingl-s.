/**
 * REPETICIÓN ESPACIADA (sistema Leitner)
 * ----------------------------------------------------------------
 * Cada elemento está en una «caja» del 0 al 5:
 *  - 0: nunca practicado.
 *  - Si aciertas, sube una caja y se repasa más tarde (1, 3, 7, 15 días…).
 *  - Si fallas, vuelve a la caja 1 y toca repasarlo enseguida.
 * Así practicas más lo que te cuesta y menos lo que ya dominas.
 */
import { shuffle, type Rng } from './random';

export interface SrsState {
  box: number;
  /** Momento (ms) a partir del cual toca repasarlo. */
  due: number;
  correct: number;
  wrong: number;
  /** true si la última respuesta fue un fallo (para «Repaso de fallos»). */
  lastWrong: boolean;
}

export type SrsMap = Record<string, SrsState>;

export const MAX_BOX = 5;
/** Días de espera según la caja (índice = caja). */
export const INTERVAL_DAYS = [0, 0, 1, 3, 7, 15] as const;
/** A partir de esta caja consideramos el elemento «dominado». */
export const MASTERED_BOX = 4;
const DAY = 86_400_000;

export function newState(): SrsState {
  return { box: 0, due: 0, correct: 0, wrong: 0, lastWrong: false };
}

/** Devuelve el nuevo estado tras responder. No modifica el original. */
export function review(state: SrsState | undefined, isCorrect: boolean, now: number): SrsState {
  const s = state ?? newState();
  const box = isCorrect ? Math.min(s.box + 1, MAX_BOX) : 1;
  return {
    box,
    due: now + INTERVAL_DAYS[box]! * DAY,
    correct: s.correct + (isCorrect ? 1 : 0),
    wrong: s.wrong + (isCorrect ? 0 : 1),
    lastWrong: !isCorrect,
  };
}

export function isDue(state: SrsState | undefined, now: number): boolean {
  return !!state && state.box > 0 && state.due <= now;
}

export function isMastered(state: SrsState | undefined): boolean {
  return !!state && state.box >= MASTERED_BOX;
}

/**
 * Elige qué practicar en una sesión, por este orden de prioridad:
 * 1) lo que toca repasar hoy (lo más atrasado primero),
 * 2) elementos nuevos,
 * 3) el resto, empezando por lo que antes tocará repasar.
 */
export function pickSession(
  ids: readonly string[],
  states: SrsMap,
  now: number,
  size: number,
  rng: Rng = Math.random,
): string[] {
  const due = ids
    .filter((id) => isDue(states[id], now))
    .sort((a, b) => states[a]!.due - states[b]!.due);
  const fresh = shuffle(
    ids.filter((id) => !states[id] || states[id]!.box === 0),
    rng,
  );
  const rest = ids
    .filter((id) => states[id] && states[id]!.box > 0 && !isDue(states[id], now))
    .sort((a, b) => states[a]!.due - states[b]!.due);
  return [...due, ...fresh, ...rest].slice(0, size);
}

/** Elementos cuya última respuesta fue un fallo. */
export function failedIds(ids: readonly string[], states: SrsMap): string[] {
  return ids.filter((id) => states[id]?.lastWrong);
}

export interface SrsSummary {
  total: number;
  practised: number;
  mastered: number;
  due: number;
  failed: number;
  correct: number;
  wrong: number;
  /** Porcentaje de aciertos (0-100), o null si aún no hay respuestas. */
  accuracy: number | null;
}

export function summarize(ids: readonly string[], states: SrsMap, now: number): SrsSummary {
  let practised = 0,
    mastered = 0,
    due = 0,
    failed = 0,
    correct = 0,
    wrong = 0;
  for (const id of ids) {
    const s = states[id];
    if (!s) continue;
    if (s.box > 0) practised++;
    if (isMastered(s)) mastered++;
    if (isDue(s, now)) due++;
    if (s.lastWrong) failed++;
    correct += s.correct;
    wrong += s.wrong;
  }
  const answered = correct + wrong;
  return {
    total: ids.length,
    practised,
    mastered,
    due,
    failed,
    correct,
    wrong,
    accuracy: answered ? Math.round((correct / answered) * 100) : null,
  };
}

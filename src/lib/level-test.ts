/**
 * TEST DE NIVEL ADAPTATIVO (orientativo, no oficial)
 * ----------------------------------------------------------------
 * - La «habilidad» estimada es un número de 0 a 6 (0-1 = A1, 1-2 = A2… 5-6 = C2).
 * - Empieza en A2. Cada acierto la sube y cada fallo la baja; los saltos son grandes
 *   al principio y cada vez más pequeños, para afinar.
 * - Cada pregunta se elige del nivel que corresponde a la habilidad actual.
 * - Resultado: el nivel más alto en el que se acierta al menos el 60 % (con 2+ preguntas).
 */
import { shuffle, type Rng } from './random';

export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
export type CefrLevel = (typeof LEVELS)[number];

export interface LevelQuestion {
  id: string;
  level: CefrLevel;
  prompt: string;
  /** La primera opción del JSON es la correcta; se barajan al mostrarlas. */
  options: string[];
  answer: string;
}

export const TEST_LENGTH = 40;
export const START_ABILITY = 1.5;
const MAX_ABILITY = 5.99;
const PASS_RATE = 0.6;
const MIN_QUESTIONS = 2;

export interface TestState {
  ability: number;
  asked: string[];
  answers: { id: string; level: CefrLevel; correct: boolean }[];
}

export function newTest(): TestState {
  return { ability: START_ABILITY, asked: [], answers: [] };
}

export function levelIndex(ability: number): number {
  return Math.min(LEVELS.length - 1, Math.max(0, Math.floor(ability)));
}

/** Tamaño del salto tras `n` respuestas: empieza en 1 y baja hasta 0,25. */
export function stepSize(n: number): number {
  return Math.max(0.25, 1 / (1 + n * 0.15));
}

/**
 * Elige la siguiente pregunta: del nivel actual si quedan; si no, del nivel más cercano
 * con preguntas sin usar (primero el de abajo).
 */
export function nextQuestion(
  state: TestState,
  bank: readonly LevelQuestion[],
  rng: Rng = Math.random,
): LevelQuestion | null {
  if (state.answers.length >= TEST_LENGTH) return null;
  const target = levelIndex(state.ability);
  for (let distance = 0; distance < LEVELS.length; distance++) {
    for (const idx of [target - distance, target + distance]) {
      if (idx < 0 || idx >= LEVELS.length) continue;
      const pool = bank.filter((q) => q.level === LEVELS[idx] && !state.asked.includes(q.id));
      if (pool.length) return shuffle(pool, rng)[0]!;
    }
  }
  return null;
}

/** Registra una respuesta y devuelve el nuevo estado (sin modificar el anterior). */
export function answerQuestion(
  state: TestState,
  question: LevelQuestion,
  correct: boolean,
): TestState {
  const step = stepSize(state.answers.length);
  const ability = Math.min(MAX_ABILITY, Math.max(0, state.ability + (correct ? step : -step)));
  return {
    ability,
    asked: [...state.asked, question.id],
    answers: [...state.answers, { id: question.id, level: question.level, correct }],
  };
}

export interface LevelStats {
  level: CefrLevel;
  asked: number;
  correct: number;
}

export interface TestResult {
  level: CefrLevel;
  stats: LevelStats[];
  correct: number;
  total: number;
}

export function computeResult(state: TestState): TestResult {
  const stats = LEVELS.map((level) => {
    const answers = state.answers.filter((a) => a.level === level);
    return { level, asked: answers.length, correct: answers.filter((a) => a.correct).length };
  });
  let level: CefrLevel = 'A1';
  for (const s of stats) {
    if (s.asked >= MIN_QUESTIONS && s.correct / s.asked >= PASS_RATE) level = s.level;
  }
  return {
    level,
    stats,
    correct: state.answers.filter((a) => a.correct).length,
    total: state.answers.length,
  };
}

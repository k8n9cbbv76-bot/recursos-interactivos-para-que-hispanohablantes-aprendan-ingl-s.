import { describe, expect, it } from 'vitest';
import bank from '../../src/data/level-test.json';
import {
  answerQuestion,
  computeResult,
  levelIndex,
  newTest,
  nextQuestion,
  stepSize,
  LEVELS,
  TEST_LENGTH,
  type CefrLevel,
  type LevelQuestion,
} from '../../src/lib/level-test';
import { seededRng } from '../../src/lib/random';

const questions = bank as LevelQuestion[];

/** Simula a un alumno que acierta todo lo que está a su nivel o por debajo. */
function simulate(maxLevel: CefrLevel | null, seed = 1) {
  const rng = seededRng(seed);
  let state = newTest();
  for (let q = nextQuestion(state, questions, rng); q; q = nextQuestion(state, questions, rng)) {
    const correct = maxLevel !== null && LEVELS.indexOf(q.level) <= LEVELS.indexOf(maxLevel);
    state = answerQuestion(state, q, correct);
  }
  return { state, result: computeResult(state) };
}

describe('banco de preguntas (level-test.json)', () => {
  it('tiene al menos 10 preguntas por nivel', () => {
    for (const level of LEVELS) {
      expect(questions.filter((q) => q.level === level).length, level).toBeGreaterThanOrEqual(10);
    }
  });
  it('cada pregunta tiene hueco, 3+ opciones distintas y la respuesta entre ellas', () => {
    for (const q of questions) {
      expect(q.prompt, q.id).toContain('___');
      expect(q.options.length, q.id).toBeGreaterThanOrEqual(3);
      expect(new Set(q.options).size, q.id).toBe(q.options.length);
      expect(q.options, q.id).toContain(q.answer);
    }
    expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length);
  });
});

describe('algoritmo adaptativo', () => {
  it('los saltos se van haciendo más pequeños', () => {
    expect(stepSize(0)).toBe(1);
    expect(stepSize(10)).toBeLessThan(stepSize(2));
    expect(stepSize(100)).toBe(0.25);
  });
  it('empieza en A2 y sube tras un acierto', () => {
    const s0 = newTest();
    expect(LEVELS[levelIndex(s0.ability)]).toBe('A2');
    const q = nextQuestion(s0, questions, seededRng(1))!;
    expect(q.level).toBe('A2');
    const s1 = answerQuestion(s0, q, true);
    expect(LEVELS[levelIndex(s1.ability)]).toBe('B1');
  });
  it('hace exactamente 40 preguntas sin repetir', () => {
    const { state } = simulate('B1');
    expect(state.answers).toHaveLength(TEST_LENGTH);
    expect(new Set(state.asked).size).toBe(TEST_LENGTH);
  });

  for (const level of LEVELS) {
    it(`un alumno de nivel ${level} obtiene ${level}`, () => {
      for (const seed of [1, 2, 3]) {
        expect(simulate(level, seed).result.level).toBe(level);
      }
    });
  }

  it('quien lo falla todo obtiene A1', () => {
    expect(simulate(null).result.level).toBe('A1');
  });

  it('el resultado incluye estadísticas por nivel', () => {
    const { result } = simulate('B2');
    expect(result.stats).toHaveLength(6);
    expect(result.total).toBe(TEST_LENGTH);
    expect(result.stats.reduce((n, s) => n + s.asked, 0)).toBe(TEST_LENGTH);
  });
});

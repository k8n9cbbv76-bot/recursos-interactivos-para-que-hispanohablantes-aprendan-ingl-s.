import { describe, expect, it } from 'vitest';
import {
  failedIds,
  isDue,
  isMastered,
  pickSession,
  review,
  summarize,
  MAX_BOX,
  type SrsMap,
} from '../../src/lib/srs';
import { seededRng } from '../../src/lib/random';

const DAY = 86_400_000;
const NOW = Date.UTC(2026, 11, 3);

describe('review (sistema Leitner)', () => {
  it('un acierto sube de caja y pospone el repaso', () => {
    const s1 = review(undefined, true, NOW);
    expect(s1.box).toBe(1);
    const s2 = review(s1, true, NOW);
    expect(s2.box).toBe(2);
    expect(s2.due).toBe(NOW + DAY);
    expect(s2.correct).toBe(2);
  });
  it('un fallo devuelve a la caja 1 y marca el elemento para repasar', () => {
    let s = review(undefined, true, NOW);
    s = review(s, true, NOW);
    s = review(s, true, NOW);
    s = review(s, false, NOW);
    expect(s.box).toBe(1);
    expect(s.lastWrong).toBe(true);
    expect(s.wrong).toBe(1);
    expect(isDue(s, NOW)).toBe(true);
  });
  it('no pasa de la caja máxima', () => {
    let s = review(undefined, true, NOW);
    for (let i = 0; i < 10; i++) s = review(s, true, NOW);
    expect(s.box).toBe(MAX_BOX);
    expect(isMastered(s)).toBe(true);
  });
  it('no modifica el estado original', () => {
    const s = review(undefined, true, NOW);
    review(s, false, NOW);
    expect(s.box).toBe(1);
  });
});

describe('pickSession', () => {
  const ids = ['a', 'b', 'c', 'd', 'e'];
  it('prioriza lo que toca repasar, luego lo nuevo y después el resto', () => {
    const states: SrsMap = {
      a: { box: 3, due: NOW + 3 * DAY, correct: 3, wrong: 0, lastWrong: false },
      b: { box: 1, due: NOW - DAY, correct: 0, wrong: 1, lastWrong: true },
      c: { box: 2, due: NOW - 2 * DAY, correct: 2, wrong: 0, lastWrong: false },
    };
    const session = pickSession(ids, states, NOW, 5, seededRng(1));
    expect(session.slice(0, 2)).toEqual(['c', 'b']); // lo más atrasado primero
    expect(new Set(session.slice(2, 4))).toEqual(new Set(['d', 'e'])); // nuevos
    expect(session[4]).toBe('a');
  });
  it('respeta el tamaño pedido y no repite', () => {
    const session = pickSession(ids, {}, NOW, 3, seededRng(2));
    expect(session).toHaveLength(3);
    expect(new Set(session).size).toBe(3);
  });
});

describe('failedIds y summarize', () => {
  const states: SrsMap = {
    a: { box: 4, due: NOW + 7 * DAY, correct: 4, wrong: 0, lastWrong: false },
    b: { box: 1, due: NOW, correct: 1, wrong: 3, lastWrong: true },
  };
  it('lista los elementos fallados', () => {
    expect(failedIds(['a', 'b', 'c'], states)).toEqual(['b']);
  });
  it('resume el progreso', () => {
    expect(summarize(['a', 'b', 'c'], states, NOW)).toEqual({
      total: 3,
      practised: 2,
      mastered: 1,
      due: 1,
      failed: 1,
      correct: 5,
      wrong: 3,
      accuracy: 63,
    });
  });
  it('devuelve precisión null si no hay respuestas', () => {
    expect(summarize(['a'], {}, NOW).accuracy).toBeNull();
  });
});

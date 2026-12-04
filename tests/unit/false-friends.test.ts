import { describe, expect, it } from 'vitest';
import data from '../../src/data/false-friends.json';
import { buildQuestion, buildQuiz, type FalseFriend } from '../../src/lib/false-friends';
import { seededRng } from '../../src/lib/random';

const list = data as FalseFriend[];

describe('datos de false-friends.json', () => {
  it('tiene al menos 60 false friends sin repetir', () => {
    expect(list.length).toBeGreaterThanOrEqual(60);
    expect(new Set(list.map((f) => f.id)).size).toBe(list.length);
  });
  it('cada uno tiene todos los campos rellenos', () => {
    for (const f of list) {
      for (const key of ['id', 'en', 'looksLike', 'meaning', 'toSay', 'example', 'exampleEs']) {
        expect(f[key as keyof FalseFriend], `${f.en} → ${key}`).toBeTruthy();
      }
      expect(f.id).toMatch(/^[a-z0-9-]+$/);
      expect(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).toContain(f.level);
    }
  });
});

describe('buildQuestion', () => {
  const actually = list.find((f) => f.id === 'actually')!;

  it('pregunta el significado e incluye la trampa', () => {
    const q = buildQuestion(actually, list, 'meaning', seededRng(1));
    expect(q.word).toBe('actually');
    expect(q.answer).toBe('en realidad, de hecho');
    expect(q.trap).toBe('actualmente');
    expect(q.options).toHaveLength(4);
    expect(q.options).toContain(q.answer);
    expect(q.options).toContain(q.trap);
    expect(new Set(q.options).size).toBe(4);
  });

  it('pregunta la traducción con el falso amigo como trampa', () => {
    const q = buildQuestion(actually, list, 'translate', seededRng(2));
    expect(q.word).toBe('actualmente');
    expect(q.answer).toBe('currently, nowadays');
    expect(q.trap).toBe('actually');
  });
});

describe('buildQuiz', () => {
  it('crea el número de preguntas pedido, sin repetir y alternando tipos', () => {
    const quiz = buildQuiz(list, 10, seededRng(3));
    expect(quiz).toHaveLength(10);
    expect(new Set(quiz.map((q) => q.id)).size).toBe(10);
    expect(quiz.map((q) => q.kind).slice(0, 2)).toEqual(['meaning', 'translate']);
  });
  it('pone primero los elementos prioritarios (fallados)', () => {
    const quiz = buildQuiz(list, 5, seededRng(4), ['rope', 'soap']);
    expect(new Set(quiz.slice(0, 2).map((q) => q.id))).toEqual(new Set(['rope', 'soap']));
  });
  it('saca los distractores de la lista completa aunque se filtre por nivel', () => {
    const a1 = list.filter((f) => f.level === 'A1');
    const quiz = buildQuiz(a1, a1.length, seededRng(5), [], list);
    for (const q of quiz) expect(q.options).toHaveLength(4);
  });
});

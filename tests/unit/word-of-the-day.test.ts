import { describe, expect, it } from 'vitest';
import { localDayNumber, pickWordOfTheDay } from '../../src/lib/word-of-the-day';
import words from '../../src/data/words-of-the-day.json';

describe('palabra del día', () => {
  it('devuelve la misma palabra durante todo el día', () => {
    const morning = new Date(2026, 11, 3, 0, 5);
    const night = new Date(2026, 11, 3, 23, 55);
    expect(pickWordOfTheDay(words, morning)).toEqual(pickWordOfTheDay(words, night));
  });

  it('cambia de palabra al día siguiente', () => {
    const today = new Date(2026, 11, 3, 12);
    const tomorrow = new Date(2026, 11, 4, 12);
    expect(localDayNumber(tomorrow) - localDayNumber(today)).toBe(1);
    expect(pickWordOfTheDay(words, today)).not.toEqual(pickWordOfTheDay(words, tomorrow));
  });

  it('recorre la lista completa de forma cíclica', () => {
    const list = ['a', 'b', 'c'];
    const start = new Date(2026, 0, 1, 12);
    const seen = new Set(
      [0, 1, 2].map((d) => pickWordOfTheDay(list, new Date(2026, 0, 1 + d, 12))),
    );
    expect(seen.size).toBe(3);
    expect(pickWordOfTheDay(list, new Date(2026, 0, 4, 12))).toBe(pickWordOfTheDay(list, start));
  });

  it('falla con un mensaje claro si la lista está vacía', () => {
    expect(() => pickWordOfTheDay([])).toThrow('vacía');
  });
});

describe('datos de words-of-the-day.json', () => {
  it('cada palabra tiene todos los campos rellenos', () => {
    for (const w of words) {
      for (const key of ['word', 'ipa', 'type', 'meaning', 'example', 'exampleEs', 'level']) {
        expect(w[key as keyof typeof w], `${w.word} → ${key}`).toBeTruthy();
      }
      expect(w.ipa).toMatch(/^\/.+\/$/);
      expect(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).toContain(w.level);
    }
  });

  it('no hay palabras repetidas', () => {
    const names = words.map((w) => w.word);
    expect(new Set(names).size).toBe(names.length);
  });
});

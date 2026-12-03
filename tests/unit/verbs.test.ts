import { describe, expect, it } from 'vitest';
import verbs from '../../src/data/irregular-verbs.json';
import { verbPattern, spokenForms, type IrregularVerb } from '../../src/lib/verbs';

const list = verbs as IrregularVerb[];

describe('datos de irregular-verbs.json', () => {
  it('tiene más de 150 verbos', () => {
    expect(list.length).toBeGreaterThan(150);
  });
  it('no repite verbos', () => {
    const bases = list.map((v) => v.base);
    expect(new Set(bases).size).toBe(bases.length);
  });
  it('cada verbo tiene todos los campos y un nivel válido', () => {
    for (const v of list) {
      expect(v.base, JSON.stringify(v)).toMatch(/^[a-z]+$/);
      expect(v.past.length, v.base).toBeGreaterThan(0);
      expect(v.participle.length, v.base).toBeGreaterThan(0);
      for (const f of [...v.past, ...v.participle]) expect(f, v.base).toMatch(/^[a-z]+$/);
      expect(v.es.trim(), v.base).not.toBe('');
      expect(['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], v.base).toContain(v.level);
    }
  });
  it('está en orden alfabético (para que sea fácil de ampliar)', () => {
    const bases = list.map((v) => v.base);
    expect(bases).toEqual([...bases].sort());
  });
});

describe('verbPattern', () => {
  it('clasifica los cuatro patrones', () => {
    expect(verbPattern({ base: 'cut', past: ['cut'], participle: ['cut'] })).toBe('AAA');
    expect(verbPattern({ base: 'buy', past: ['bought'], participle: ['bought'] })).toBe('ABB');
    expect(verbPattern({ base: 'come', past: ['came'], participle: ['come'] })).toBe('ABA');
    expect(verbPattern({ base: 'write', past: ['wrote'], participle: ['written'] })).toBe('ABC');
  });
});

describe('spokenForms', () => {
  it('lee la primera variante de cada forma', () => {
    const be = list.find((v) => v.base === 'be')!;
    expect(spokenForms(be)).toBe('be, was, been');
  });
});

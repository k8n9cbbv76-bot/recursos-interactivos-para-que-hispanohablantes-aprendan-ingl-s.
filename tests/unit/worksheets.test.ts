import { describe, expect, it } from 'vitest';
import verbs from '../../src/data/irregular-verbs.json';
import falseFriends from '../../src/data/false-friends.json';
import phrasalVerbs from '../../src/data/phrasal-verbs.json';
import {
  BLANK,
  hashSeed,
  matchingWorksheet,
  phrasalWorksheet,
  printItems,
  verbWorksheet,
} from '../../src/lib/worksheets';
import type { IrregularVerb } from '../../src/lib/verbs';
import type { FalseFriend } from '../../src/lib/false-friends';
import type { PhrasalVerb } from '../../src/lib/phrasal-verbs';

describe('hashSeed', () => {
  it('es estable y distingue textos distintos', () => {
    expect(hashSeed('fichas')).toBe(hashSeed('fichas'));
    expect(hashSeed('a')).not.toBe(hashSeed('b'));
  });
});

describe('verbWorksheet', () => {
  const rows = verbWorksheet(verbs as IrregularVerb[], 'verbos', 20);
  it('elige 20 verbos distintos en orden alfabético', () => {
    expect(rows).toHaveLength(20);
    expect(new Set(rows.map((r) => r.base)).size).toBe(20);
    expect(rows.map((r) => r.base)).toEqual(
      [...rows.map((r) => r.base)].sort((a, b) => a.localeCompare(b)),
    );
  });
  it('sale siempre igual con la misma semilla', () => {
    expect(verbWorksheet(verbs as IrregularVerb[], 'verbos', 20)).toEqual(rows);
    expect(verbWorksheet(verbs as IrregularVerb[], 'otra', 20)).not.toEqual(rows);
  });
});

describe('matchingWorksheet', () => {
  const sheet = matchingWorksheet(falseFriends as FalseFriend[], 'ff', 12);
  it('cada palabra apunta a su significado real', () => {
    expect(sheet.left).toHaveLength(12);
    sheet.left.forEach((en, i) => {
      const ff = (falseFriends as FalseFriend[]).find((f) => f.en === en)!;
      const idx = sheet.answers[i]!.charCodeAt(0) - 97;
      expect(sheet.right[idx]).toBe(ff.meaning);
    });
  });
  it('las letras de la solución no se repiten', () => {
    expect(new Set(sheet.answers).size).toBe(12);
  });
});

describe('phrasalWorksheet', () => {
  const { items, bank } = phrasalWorksheet(phrasalVerbs as PhrasalVerb[], 'pv', 15);
  it('cada frase tiene un hueco y su partícula está en el banco', () => {
    expect(items).toHaveLength(15);
    for (const it of items) {
      expect(it.sentence).toContain('_____');
      expect(bank).toContain(it.answer);
    }
    expect(new Set(bank).size).toBe(bank.length);
  });
});

describe('printItems', () => {
  it('dibuja el hueco y da la solución con letra en las de elección', () => {
    const [gap, choice] = printItems([
      { type: 'gap', prompt: 'I live ___ Madrid.', answers: ['in'] },
      { type: 'choice', prompt: 'She ___ tired.', options: ['is', 'are'], answer: 'is' },
    ]);
    expect(gap!.text).toBe(`I live ${BLANK} Madrid.`);
    expect(gap!.solution).toBe('in');
    expect(choice!.options).toEqual(['a) is', 'b) are']);
    expect(choice!.solution).toBe('a) is');
  });
});

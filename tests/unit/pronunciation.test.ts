import { describe, expect, it } from 'vitest';
import phonemes from '../../src/data/phonemes.json';
import minimalPairs from '../../src/data/minimal-pairs.json';
import { buildRound, roundMessage, ROUND_SIZE, type Contrast } from '../../src/lib/pronunciation';
import { seededRng } from '../../src/lib/random';

const contrasts = minimalPairs.contrasts as Contrast[];

describe('tabla de sonidos (phonemes.json)', () => {
  it('tiene los 44 sonidos del inglés británico, sin repetir', () => {
    expect(phonemes).toHaveLength(44);
    expect(new Set(phonemes.map((p) => p.ipa)).size).toBe(44);
  });

  it('cada sonido tiene tipo válido y al menos dos ejemplos', () => {
    for (const p of phonemes) {
      expect(['vowel', 'diphthong', 'consonant']).toContain(p.type);
      expect(p.examples.length).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('pares mínimos (minimal-pairs.json)', () => {
  it('ids únicos y válidos como valor de formulario', () => {
    const ids = contrasts.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z-]+$/);
  });

  it('cada contraste tiene al menos 5 pares, sin palabras repetidas', () => {
    for (const c of contrasts) {
      expect(c.pairs.length, c.id).toBeGreaterThanOrEqual(5);
      const words = c.pairs.flatMap((p) => [p.a.word, p.b.word]);
      expect(new Set(words).size, c.id).toBe(words.length);
    }
  });

  it('las dos palabras de un par se escriben y se transcriben distinto', () => {
    for (const c of contrasts)
      for (const p of c.pairs) {
        expect(p.a.word).not.toBe(p.b.word);
        expect(p.a.ipa).not.toBe(p.b.ipa);
      }
  });
});

describe('buildRound', () => {
  it('crea una ronda de 10 preguntas sin repetir pares', () => {
    const round = buildRound(contrasts, 'all', seededRng(1));
    expect(round).toHaveLength(ROUND_SIZE);
    const keys = round.map((q) =>
      q.options
        .map((o) => o.word)
        .sort()
        .join('|'),
    );
    expect(new Set(keys).size).toBe(ROUND_SIZE);
  });

  it('la palabra que suena es siempre una de las dos opciones', () => {
    for (const q of buildRound(contrasts, 'all', seededRng(7)))
      expect(q.options).toContainEqual(q.target);
  });

  it('filtra por contraste y no pide más preguntas que pares', () => {
    const c = contrasts[0]!;
    const round = buildRound(contrasts, c.id, seededRng(3), 50);
    expect(round).toHaveLength(c.pairs.length);
    expect(round.every((q) => q.contrastId === c.id)).toBe(true);
  });

  it('es reproducible con la misma semilla', () => {
    expect(buildRound(contrasts, 'all', seededRng(9))).toEqual(
      buildRound(contrasts, 'all', seededRng(9)),
    );
  });
});

describe('roundMessage', () => {
  it('cambia según el porcentaje de aciertos', () => {
    expect(roundMessage(10, 10)).toMatch(/nativo/);
    expect(roundMessage(7, 10)).toMatch(/Muy bien/);
    expect(roundMessage(5, 10)).toMatch(/buen camino/);
    expect(roundMessage(1, 10)).toMatch(/cuestan/);
  });
});

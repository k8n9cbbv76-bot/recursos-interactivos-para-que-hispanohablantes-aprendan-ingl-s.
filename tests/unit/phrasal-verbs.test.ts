import { describe, expect, it } from 'vitest';
import data from '../../src/data/phrasal-verbs.json';
import {
  buildPvQuestion,
  buildPvQuiz,
  gapSentence,
  parseExample,
  phrase,
  plainExample,
  type PhrasalVerb,
} from '../../src/lib/phrasal-verbs';
import { seededRng } from '../../src/lib/random';

const list = data as PhrasalVerb[];

describe('datos de phrasal-verbs.json', () => {
  it('tiene al menos 150 phrasal verbs con id único', () => {
    expect(list.length).toBeGreaterThanOrEqual(150);
    expect(new Set(list.map((p) => p.id)).size).toBe(list.length);
  });
  it('cada entrada tiene todos los campos válidos', () => {
    for (const p of list) {
      for (const key of ['id', 'verb', 'particle', 'meaning', 'example', 'exampleEs']) {
        expect(p[key as keyof PhrasalVerb], `${p.id} → ${key}`).toBeTruthy();
      }
      expect(['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], p.id).toContain(p.level);
      expect(['separable', 'inseparable', 'intransitive'], p.id).toContain(p.type);
    }
  });
  it('cada ejemplo permite generar el hueco de la partícula', () => {
    for (const p of list) {
      expect(gapSentence(p), `${p.id}: «${p.example}»`).not.toBeNull();
    }
  });
});

describe('ejemplos', () => {
  it('parseExample separa las partes destacadas', () => {
    expect(parseExample('[Turn] the music [down].')).toEqual([
      { text: 'Turn', highlight: true },
      { text: ' the music ', highlight: false },
      { text: 'down', highlight: true },
      { text: '.', highlight: false },
    ]);
  });
  it('plainExample quita los corchetes', () => {
    expect(plainExample('She [gave up] smoking.')).toBe('She gave up smoking.');
  });
  it('gapSentence crea el hueco en la partícula', () => {
    expect(gapSentence({ example: 'She [gave up] smoking.', particle: 'up' })).toBe(
      'She gave _____ smoking.',
    );
    expect(gapSentence({ example: '[Turn] the music [down].', particle: 'down' })).toBe(
      'Turn the music _____.',
    );
    expect(gapSentence({ example: 'I [put up with] it.', particle: 'up with' })).toBe(
      'I put _____ it.',
    );
  });
  it('gapSentence no corta palabras a medias', () => {
    expect(gapSentence({ example: 'I [setup] it.', particle: 'up' })).toBeNull();
  });
});

describe('preguntas', () => {
  const giveUp = list.find((p) => p.id === 'give-up')!;
  it('de partícula: 4 opciones sin otras partículas válidas para el mismo verbo', () => {
    const q = buildPvQuestion(giveUp, list, 'particle', seededRng(1));
    expect(q.answer).toBe('up');
    expect(q.options).toHaveLength(4);
    expect(new Set(q.options).size).toBe(4);
    const giveParticles = list.filter((p) => p.verb === 'give').map((p) => p.particle);
    for (const o of q.options.filter((o) => o !== 'up')) expect(giveParticles).not.toContain(o);
    expect(q.text).toContain('_____');
  });
  it('de significado: incluye la respuesta correcta', () => {
    const q = buildPvQuestion(giveUp, list, 'meaning', seededRng(2));
    expect(q.text).toBe(phrase(giveUp));
    expect(q.options).toContain(giveUp.meaning);
    expect(q.options).toHaveLength(4);
  });
  it('el quiz alterna tipos, no repite y prioriza los fallados', () => {
    const quiz = buildPvQuiz(list, 10, seededRng(3), ['look-after']);
    expect(quiz).toHaveLength(10);
    expect(quiz[0]!.id).toBe('look-after');
    expect(new Set(quiz.map((q) => q.id)).size).toBe(10);
    expect(quiz.slice(0, 2).map((q) => q.kind)).toEqual(['particle', 'meaning']);
  });
});

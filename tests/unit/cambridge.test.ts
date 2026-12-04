import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import exams from '../../src/data/cambridge-exams.json';

const DIR = 'src/data/cambridge';
const files = readdirSync(DIR)
  .filter((f) => f.endsWith('.json'))
  .map((f) => f.replace(/\.json$/, ''));

interface Item {
  type: 'gap' | 'choice';
  prompt: string;
  answers?: string[];
  options?: string[];
  answer?: string;
  context?: string;
  keyword?: string;
}

describe('exámenes de Cambridge', () => {
  it.each(Object.entries(exams))('«%s» tiene las cuatro partes de Use of English', (slug, exam) => {
    expect(exam.slug).toBe(slug);
    expect(exam.useOfEnglish.map((p) => p.part)).toEqual([1, 2, 3, 4]);
    for (const p of exam.useOfEnglish) expect(files).toContain(`${slug}-parte-${p.part}`);
    // Reading and Use of English: la suma de preguntas de las partes 1–4 cabe en el total
    const reading = exam.papers[0]!;
    const uoe = exam.useOfEnglish.reduce((n, p) => n + p.questions, 0);
    expect(uoe).toBeLessThan(reading.questions);
  });

  it('cada archivo de ejercicios corresponde a un examen y una parte', () => {
    for (const f of files) expect(f).toMatch(/^(b2-first|c1-advanced)-parte-[1-4]$/);
  });
});

describe.each(files)('ejercicio «%s»', (name) => {
  const data = JSON.parse(readFileSync(`${DIR}/${name}.json`, 'utf8')) as { items: Item[] };
  const part = Number(name.at(-1));

  it('tiene al menos 6 preguntas y un solo hueco en cada una', () => {
    expect(data.items.length).toBeGreaterThanOrEqual(6);
    for (const item of data.items) expect(item.prompt.split('___').length - 1).toBe(1);
  });

  it('usa el formato de su parte', () => {
    for (const item of data.items) {
      if (part === 1) {
        expect(item.type).toBe('choice');
        expect(item.options).toHaveLength(4);
        expect(item.options).toContain(item.answer);
      } else {
        expect(item.type).toBe('gap');
      }
      if (part === 2) for (const a of item.answers!) expect(a.split(' ')).toHaveLength(1);
      if (part === 3) expect(item.prompt).toMatch(/\([A-Z]+\)$/);
      if (part === 4) {
        expect(item.context).toBeTruthy();
        expect(item.keyword).toMatch(/^[A-Z']+$/);
        // La palabra clave debe aparecer en todas las respuestas aceptadas
        for (const a of item.answers!) expect(a).toContain(item.keyword!.toLowerCase());
      }
    }
  });
});

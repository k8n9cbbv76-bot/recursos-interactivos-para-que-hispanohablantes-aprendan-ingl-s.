import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const CONTENT = 'src/content/grammar';
const EXERCISES = 'src/data/grammar-exercises';

const topics = readdirSync(CONTENT)
  .filter((f) => f.endsWith('.mdx'))
  .map((f) => f.replace(/\.mdx$/, ''));
const exercises = readdirSync(EXERCISES)
  .filter((f) => f.endsWith('.json'))
  .map((f) => f.replace(/\.json$/, ''));

describe('temas de gramática', () => {
  it('cada tema tiene su ejercicio y cada ejercicio su tema', () => {
    expect(topics.length).toBeGreaterThan(0);
    expect([...exercises].sort()).toEqual([...topics].sort());
  });

  it('los nombres de archivo sirven como URL (minúsculas, sin acentos)', () => {
    for (const t of topics) expect(t).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it.each(exercises)('el ejercicio «%s» tiene huecos bien marcados', (name) => {
    const data = JSON.parse(readFileSync(`${EXERCISES}/${name}.json`, 'utf8')) as {
      items: { type: string; prompt: string }[];
    };
    expect(data.items.length).toBeGreaterThanOrEqual(6);
    for (const item of data.items) expect(item.prompt.split('___').length - 1).toBe(1);
  });
});

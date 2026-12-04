import { describe, expect, it } from 'vitest';
import {
  collectTags,
  countWords,
  formatDate,
  readingTime,
  relatedPosts,
  slugify,
  sortByDate,
  type PostLike,
} from '../../src/lib/blog';

const post = (id: string, category: string, tags: string[], date: string): PostLike => ({
  id,
  data: { category, tags, pubDate: new Date(date) },
});

describe('slugify', () => {
  it('quita acentos, eñes y símbolos', () => {
    expect(slugify('Pronunciación')).toBe('pronunciacion');
    expect(slugify('Año nuevo')).toBe('ano-nuevo');
    expect(slugify('  Make & Do!  ')).toBe('make-do');
    expect(slugify('B2 First')).toBe('b2-first');
  });
});

describe('tiempo de lectura', () => {
  it('cuenta palabras ignorando imports, etiquetas y destinos de enlaces', () => {
    const md = [
      "import X from './x.astro';",
      '## Título del apartado',
      'Una frase con [un enlace](/verbos-irregulares/) y **negrita**.',
      '<Mistake wrong="I am agree" right="I agree" />',
    ].join('\n');
    expect(countWords(md)).toBe(10);
  });

  it('redondea y nunca baja de 1 minuto', () => {
    expect(readingTime('hola')).toBe(1);
    expect(readingTime('palabra '.repeat(1000), 200)).toBe(5);
  });
});

describe('artículos', () => {
  const a = post('a', 'vocabulario', ['Make y do', 'verbos'], '2026-01-01');
  const b = post('b', 'vocabulario', ['verbos'], '2026-02-01');
  const c = post('c', 'gramatica', ['make y do', 'verbos'], '2026-01-15');
  const d = post('d', 'examenes', ['Cambridge'], '2026-03-01');

  it('ordena del más reciente al más antiguo', () => {
    expect(sortByDate([a, b, c, d]).map((p) => p.id)).toEqual(['d', 'b', 'c', 'a']);
  });

  it('elige relacionados por etiquetas y categoría, sin incluirse a sí mismo', () => {
    // c comparte 2 etiquetas (4 puntos); b comparte 1 etiqueta + categoría (3); d nada
    expect(relatedPosts(a, [a, b, c, d]).map((p) => p.id)).toEqual(['c', 'b']);
    expect(relatedPosts(d, [a, b, c, d])).toEqual([]);
  });

  it('agrupa etiquetas aunque cambien mayúsculas', () => {
    const tags = collectTags([a, b, c, d]);
    expect(tags[0]).toEqual({ slug: 'verbos', name: 'verbos', count: 3 });
    expect(tags.find((t) => t.slug === 'make-y-do')?.count).toBe(2);
  });

  it('escribe la fecha en español', () => {
    expect(formatDate(new Date('2026-12-03'))).toBe('3 de diciembre de 2026');
  });
});

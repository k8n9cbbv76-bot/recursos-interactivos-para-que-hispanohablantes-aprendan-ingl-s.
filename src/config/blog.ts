/**
 * CATEGORÍAS DEL BLOG
 * ------------------------------------------------------------------
 * Cada artículo pertenece a una sola categoría (campo `category`, con el
 * `slug` de esta lista). Para crear una categoría nueva, copia un bloque
 * y cambia los textos: la página /blog/categoria/<slug>/ se crea sola en
 * cuanto haya un artículo publicado en ella.
 */
export const CATEGORIES = [
  {
    slug: 'gramatica',
    name: 'Gramática',
    description:
      'Artículos de gramática inglesa explicados en español: tiempos verbales, estructuras y dudas frecuentes.',
  },
  {
    slug: 'vocabulario',
    name: 'Vocabulario',
    description:
      'Palabras que se confunden, expresiones útiles y vocabulario por temas para hispanohablantes.',
  },
  {
    slug: 'pronunciacion',
    name: 'Pronunciación',
    description:
      'Cómo pronunciar los sonidos del inglés que más nos cuestan a los hispanohablantes, con trucos y ejemplos.',
  },
  {
    slug: 'examenes',
    name: 'Exámenes oficiales',
    description:
      'Consejos y estrategias para aprobar Cambridge, la EOI y otros exámenes oficiales de inglés.',
  },
  {
    slug: 'consejos',
    name: 'Consejos para aprender',
    description:
      'Métodos, rutinas y recursos para aprender inglés por tu cuenta con constancia y sin perder el tiempo.',
  },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]['slug'];

/** Artículos por página en el listado del blog. */
export const POSTS_PER_PAGE = 12;

/** Palabras por minuto para calcular el tiempo de lectura. */
export const WORDS_PER_MINUTE = 200;

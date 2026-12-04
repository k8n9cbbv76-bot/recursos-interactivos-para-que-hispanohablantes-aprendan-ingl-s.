/**
 * Lógica pura del blog (sin Astro ni DOM): tiempo de lectura,
 * etiquetas en URL, artículos relacionados y fechas.
 */

/** Forma mínima de un artículo que necesitan estas funciones. */
export interface PostLike {
  id: string;
  data: {
    category: string;
    tags: string[];
    pubDate: Date;
    draft?: boolean;
  };
}

/** Convierte un texto en un trozo de URL: minúsculas, sin acentos y con guiones. */
export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/ñ/g, 'n')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Cuenta las palabras de un texto Markdown/MDX ignorando código, etiquetas y enlaces. */
export function countWords(markdown: string): number {
  const text = markdown
    .replace(/^---[\s\S]*?---/, ' ') // datos del principio
    .replace(/```[\s\S]*?```/g, ' ') // bloques de código
    .replace(/^\s*(import|export)\s.*$/gm, ' ') // líneas de import en MDX
    .replace(/<[^>]+>/g, ' ') // etiquetas HTML y componentes
    .replace(/\]\([^)]*\)/g, ' ') // destino de los enlaces
    .replace(/[#>*_`|[\]{}()-]/g, ' ');
  return text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

/** Minutos de lectura (mínimo 1). */
export function readingTime(markdown: string, wordsPerMinute = 200): number {
  return Math.max(1, Math.round(countWords(markdown) / wordsPerMinute));
}

/** Del más reciente al más antiguo; a igual fecha, por id para que el orden sea estable. */
export function sortByDate<T extends PostLike>(posts: T[]): T[] {
  return [...posts].sort(
    (a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime() || a.id.localeCompare(b.id),
  );
}

/**
 * Artículos relacionados: 2 puntos por cada etiqueta compartida y 1 por
 * compartir categoría. Solo cuenta los que tienen algo en común; a igualdad
 * de puntos, gana el más reciente.
 */
export function relatedPosts<T extends PostLike>(current: T, all: T[], limit = 3): T[] {
  const tags = new Set(current.data.tags.map(slugify));
  return sortByDate(all)
    .filter((p) => p.id !== current.id)
    .map((p) => ({
      p,
      score:
        p.data.tags.filter((t) => tags.has(slugify(t))).length * 2 +
        (p.data.category === current.data.category ? 1 : 0),
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.p);
}

/** Todas las etiquetas usadas, agrupadas por su slug, con cuántos artículos las usan. */
export function collectTags(posts: PostLike[]): { slug: string; name: string; count: number }[] {
  const map = new Map<string, { slug: string; name: string; count: number }>();
  for (const post of posts) {
    for (const tag of new Set(post.data.tags)) {
      const slug = slugify(tag);
      const entry = map.get(slug) ?? { slug, name: tag, count: 0 };
      entry.count++;
      map.set(slug, entry);
    }
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'es'));
}

/** Fecha en español: «3 de diciembre de 2026». */
export function formatDate(date: Date): string {
  return date.toLocaleDateString('es-ES', { dateStyle: 'long', timeZone: 'UTC' });
}

/** Fecha en formato AAAA-MM-DD (para atributos datetime y datos estructurados). */
export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

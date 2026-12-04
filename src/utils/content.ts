/**
 * Acceso a las colecciones de contenido (depende de Astro, por eso no vive en src/lib).
 * Se prueba con los tests e2e.
 */
import exams from '../data/cambridge-exams.json';
import { getWorksheets } from './worksheets';
import { getCollection, type CollectionEntry } from 'astro:content';
import { CATEGORIES } from '../config/blog';
import { SECTIONS } from '../config/navigation';
import { sortByDate } from '../lib/blog';

export type Post = CollectionEntry<'blog'>;

/**
 * Artículos que aparecen en listados, etiquetas y relacionados.
 * En producción solo los publicados; con `npm run dev` también los borradores,
 * para que puedas revisarlos antes de publicarlos.
 */
export async function getListedPosts(): Promise<Post[]> {
  const posts = await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft);
  return sortByDate(posts);
}

/** Todos los artículos, borradores incluidos (cada uno tiene su página, con noindex si es borrador). */
export async function getAllPosts(): Promise<Post[]> {
  return sortByDate(await getCollection('blog'));
}

export function categoryOf(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug)!;
}

/** Título legible de una página interna a partir de su ruta (para los enlaces «Practica con…»). */
export async function pageTitle(path: string): Promise<string | undefined> {
  const section = SECTIONS.find((s) => s.href === path && s.available);
  if (section) return section.title;
  if (path === '/verbos-irregulares/lista/') return 'Lista de verbos irregulares';
  const grammar = path.match(/^\/gramatica\/([a-z0-9-]+)\/$/);
  if (grammar) {
    const topics = await getCollection(
      'grammar',
      ({ id, data }) => id === grammar[1] && !data.draft,
    );
    return topics[0]?.data.heading;
  }
  const post = path.match(/^\/blog\/([a-z0-9-]+)\/$/);
  if (post) {
    const posts = await getListedPosts();
    return posts.find((p) => p.id === post[1])?.data.heading ?? undefined;
  }
  return undefined;
}

/** Artículos publicados que enlazan a esta página en su campo `related`. */
export async function postsLinkingTo(path: string): Promise<Post[]> {
  return (await getListedPosts()).filter((p) => p.data.related.includes(path));
}

/* ------------------------------------------------------------------ */
/* Imágenes para redes sociales (Open Graph), generadas al compilar   */
/* ------------------------------------------------------------------ */

export interface OgEntry {
  /** Texto pequeño de arriba (sección). */
  kicker: string;
  /** Título grande. */
  title: string;
}

/** Ruta de la imagen OG de una página: «/gramatica/condicionales/» → «/og/gramatica/condicionales.png». */
export function ogImagePath(pagePath: string): string {
  const key = pagePath.replace(/^\/|\/$/g, '') || 'portada';
  return `/og/${key}.png`;
}

let ogCache: Promise<Map<string, OgEntry>> | undefined;

/** Todas las páginas que tienen imagen OG propia, indexadas por su ruta. */
export function getOgEntries(): Promise<Map<string, OgEntry>> {
  ogCache ??= (async () => {
    const map = new Map<string, OgEntry>();
    map.set('/', { kicker: 'Inglés Claro', title: 'El inglés, explicado en español y sin rodeos' });
    for (const s of SECTIONS.filter((s) => s.available)) {
      map.set(s.href, { kicker: s.title, title: s.description });
    }
    map.set('/verbos-irregulares/lista/', {
      kicker: 'Verbos irregulares',
      title: 'Lista completa de verbos irregulares en inglés con traducción',
    });
    map.set('/blog/', { kicker: 'Blog', title: 'Artículos y trucos para mejorar tu inglés' });
    for (const exam of Object.values(exams)) {
      map.set(`/cambridge/${exam.slug}/`, {
        kicker: 'Exámenes Cambridge',
        title: `${exam.name} (${exam.oldName}): el examen y práctica de Use of English`,
      });
    }
    for (const ws of await getWorksheets()) {
      map.set(`/fichas/${ws.slug}/`, { kicker: 'Ficha para imprimir', title: ws.heading });
    }
    for (const t of await getCollection('grammar', ({ data }) => !data.draft)) {
      map.set(`/gramatica/${t.id}/`, { kicker: 'Gramática inglesa', title: t.data.heading });
    }
    for (const p of await getAllPosts()) {
      map.set(`/blog/${p.id}/`, {
        kicker: `Blog · ${categoryOf(p.data.category).name}`,
        title: p.data.heading ?? p.data.title,
      });
    }
    return map;
  })();
  return ogCache;
}

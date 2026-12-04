import { SITE } from '../config/site';

/** Construye el <title>: «Título de la página | Inglés Claro». La portada usa su propio título. */
export function buildTitle(pageTitle?: string): string {
  if (!pageTitle) return `${SITE.name}: ${SITE.tagline}`;
  if (pageTitle.includes(SITE.name)) return pageTitle;
  return `${pageTitle} | ${SITE.name}`;
}

/** URL absoluta y canónica (con barra final) a partir de una ruta. */
export function canonicalUrl(pathname: string, base: string = SITE.url): string {
  const url = new URL(pathname, base);
  url.search = '';
  url.hash = '';
  if (!url.pathname.endsWith('/') && !/\.[a-z0-9]+$/i.test(url.pathname)) url.pathname += '/';
  return url.href;
}

/** Recorta una descripción a ~155 caracteres sin cortar palabras (límite habitual de Google). */
export function clampDescription(text: string, max = 155): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`;
}

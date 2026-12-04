// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';
import { readdirSync, readFileSync } from 'node:fs';
import { SITE } from './src/config/site.ts';

/**
 * Rutas de los archivos marcados como borrador (`draft: true`) en una carpeta de contenido.
 * @param {string} folder
 * @param {string} urlPrefix
 */
function draftPaths(folder, urlPrefix) {
  return readdirSync(folder)
    .filter((f) => /\.mdx?$/.test(f))
    .filter((f) => /^draft:\s*true\s*$/m.test(readFileSync(`${folder}/${f}`, 'utf8')))
    .map((f) => `${urlPrefix}${f.replace(/\.mdx?$/, '')}/`);
}

const blogFiles = readdirSync('./src/content/blog').filter((f) => /\.mdx?$/.test(f));
const blogDrafts = draftPaths('./src/content/blog', '/blog/');

// Páginas que nunca deben aparecer en el sitemap (no indexables).
const EXCLUDE_FROM_SITEMAP = [
  '/404/',
  '/contacto/gracias/',
  '/mi-progreso/',
  ...blogDrafts,
  // Mientras no haya ningún artículo publicado, la portada del blog lleva noindex.
  ...(blogDrafts.length === blogFiles.length ? ['/blog/'] : []),
];
// Secciones enteras fuera del sitemap: las etiquetas del blog llevan noindex.
const EXCLUDE_PREFIXES = ['/blog/etiqueta/'];

export default defineConfig({
  site: SITE.url,
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => {
        const path = new URL(page).pathname;
        return (
          !EXCLUDE_FROM_SITEMAP.includes(path) &&
          !EXCLUDE_PREFIXES.some((prefix) => path.startsWith(prefix))
        );
      },
    }),
  ],
});

// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';
import { SITE } from './src/config/site.ts';

// Páginas que nunca deben aparecer en el sitemap (no indexables).
const EXCLUDE_FROM_SITEMAP = ['/404/', '/contacto/gracias/'];

export default defineConfig({
  site: SITE.url,
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !EXCLUDE_FROM_SITEMAP.some((path) => page.endsWith(path)),
    }),
  ],
});

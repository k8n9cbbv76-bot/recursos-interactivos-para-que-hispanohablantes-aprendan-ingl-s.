/**
 * Auditoría SEO de la web ya generada (dist/). Revisa TODAS las páginas, no solo las de los tests:
 *  - un único <h1>, sin saltos de nivel en los encabezados (h2 → h4);
 *  - título de 60 caracteres como máximo (sin contar « | Inglés Claro») y sin repetir;
 *  - descripción de 50 a 165 caracteres y sin repetir;
 *  - enlace canónico, texto alternativo en imágenes y datos estructurados válidos;
 *  - las páginas indexables están en el sitemap y las «noindex» no.
 * Uso: npm run check:seo (después de npm run build)
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const DIST = 'dist';
const SUFFIX = ' | Inglés Claro';
const MAX_TITLE = 60;

const decode = (s) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return htmlFiles(path);
    return name.endsWith('.html') ? [path] : [];
  });
}

const sitemap = readdirSync(DIST)
  .filter((f) => /^sitemap.*\.xml$/.test(f))
  .map((f) => readFileSync(join(DIST, f), 'utf8'))
  .join('');
const inSitemap = new Set(
  [...sitemap.matchAll(/<loc>https?:\/\/[^/<]+(\/[^<]*)<\/loc>/g)].map((m) => m[1]),
);

const problems = [];
const titles = new Map();
const descriptions = new Map();
const files = htmlFiles(DIST);

for (const file of files) {
  const path =
    '/' +
    relative(DIST, file)
      .split(sep)
      .join('/')
      .replace(/index\.html$/, '');
  if (path === '/404.html') continue;
  const html = readFileSync(file, 'utf8');
  const say = (msg) => problems.push(`${path}: ${msg}`);

  const title = decode(html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '');
  const description = decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '');
  const robots = html.match(/<meta name="robots" content="([^"]*)"/)?.[1] ?? '';
  const noindex = robots.includes('noindex');

  if (!title) say('no tiene título');
  const shortTitle = title.endsWith(SUFFIX) ? title.slice(0, -SUFFIX.length) : title;
  if (shortTitle.length > MAX_TITLE)
    say(`título de ${shortTitle.length} caracteres (máximo ${MAX_TITLE}): «${shortTitle}»`);
  if (description.length < 50 || description.length > 165)
    say(`descripción de ${description.length} caracteres (entre 50 y 165)`);
  if (!noindex) {
    titles.set(title, [...(titles.get(title) ?? []), path]);
    descriptions.set(description, [...(descriptions.get(description) ?? []), path]);
  }

  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) say(`tiene ${h1} <h1>`);
  const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
  const jump = levels.findIndex((l, i) => i > 0 && l > levels[i - 1] + 1);
  if (jump > 0) say(`salta de <h${levels[jump - 1]}> a <h${levels[jump]}>`);

  if (!html.includes('rel="canonical"')) say('no tiene enlace canónico');
  for (const img of html.match(/<img\b[^>]*>/g) ?? []) {
    if (!/\balt=/.test(img)) say(`imagen sin texto alternativo: ${img.slice(0, 80)}`);
  }
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(m[1]);
    } catch {
      say('datos estructurados (JSON-LD) mal formados');
    }
  }

  if (!noindex && !inSitemap.has(path)) say('se puede indexar pero no está en el sitemap');
  if (noindex && inSitemap.has(path)) say('tiene «noindex» pero está en el sitemap');
}

for (const [title, paths] of titles)
  if (paths.length > 1) problems.push(`título repetido «${title}»: ${paths.join(', ')}`);
for (const [, paths] of descriptions)
  if (paths.length > 1) problems.push(`descripción repetida: ${paths.join(', ')}`);

if (problems.length) {
  console.error(`✗ ${problems.length} problemas de SEO:\n  - ${problems.join('\n  - ')}`);
  process.exit(1);
}
console.log(`✓ SEO correcto en ${files.length} páginas (${inSitemap.size} en el sitemap).`);

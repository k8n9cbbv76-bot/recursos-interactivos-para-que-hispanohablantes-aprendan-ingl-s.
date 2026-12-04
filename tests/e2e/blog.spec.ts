import { readdirSync, readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

// Leemos los artículos directamente de los archivos para saber cuáles son borradores.
const DIR = 'src/content/blog';
const posts = readdirSync(DIR)
  .filter((f) => f.endsWith('.mdx'))
  .map((f) => ({
    path: `/blog/${f.replace(/\.mdx$/, '')}/`,
    draft: /^draft:\s*true\s*$/m.test(readFileSync(`${DIR}/${f}`, 'utf8')),
  }));
const drafts = posts.filter((p) => p.draft);
const published = posts.filter((p) => !p.draft);

test.describe('blog', () => {
  test('la portada del blog lista solo los artículos publicados', async ({ page }) => {
    await page.goto('/blog/');
    const links = page.locator('.post-card h2 a');
    await expect(links).toHaveCount(Math.min(published.length, 12));
    for (const d of drafts) await expect(page.locator(`a[href="${d.path}"]`)).toHaveCount(0);
    if (published.length === 0) {
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    }
  });

  for (const d of drafts) {
    test(`el borrador ${d.path} existe, avisa y no se indexa`, async ({ page }) => {
      await page.goto(d.path);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
      await expect(page.getByRole('note').filter({ hasText: 'Borrador' })).toBeVisible();
    });
  }

  test('el sitemap y el RSS no incluyen borradores ni etiquetas', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap-0.xml')).text();
    const rss = await (await request.get('/rss.xml')).text();
    for (const d of drafts) {
      expect(sitemap).not.toContain(d.path);
      expect(rss).not.toContain(d.path);
    }
    expect(sitemap).not.toContain('/blog/etiqueta/');
    expect(sitemap).toContain('/gramatica/condicionales/');
  });

  test('el índice del artículo lleva a cada sección', async ({ page }) => {
    await page.goto('/blog/diferencia-entre-make-y-do/');
    await page.locator('.toc a').first().click();
    await expect(page).toHaveURL(/#la-regla-general$/);
    await expect(page.locator('#la-regla-general')).toBeInViewport();
    // Solo la cabecera del artículo (las tarjetas de artículos relacionados también lo dicen)
    await expect(page.getByText(/Publicado el .*min de lectura/)).toBeVisible();
  });
});

test.describe('imágenes para redes sociales', () => {
  test('cada tema de gramática y artículo tiene su propia imagen PNG', async ({
    page,
    request,
  }) => {
    for (const path of ['/gramatica/condicionales/', '/blog/diferencia-entre-make-y-do/']) {
      await page.goto(path);
      const url = await page.locator('meta[property="og:image"]').getAttribute('content');
      const ogPath = `/og${path.replace(/\/$/, '')}.png`;
      expect(url).toMatch(new RegExp(`${ogPath.replace(/\./g, '\\.')}$`));
      const res = await request.get(ogPath);
      expect(res.status()).toBe(200);
      expect(res.headers()['content-type']).toContain('image/png');
      expect((await res.body()).length).toBeGreaterThan(10_000);
    }
  });

  test('las páginas sin imagen propia usan la imagen por defecto', async ({ page }) => {
    await page.goto('/sobre-mi/');
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      /og-default\.png$/,
    );
  });
});

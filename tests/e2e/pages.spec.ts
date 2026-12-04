import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const PAGES = [
  '/',
  '/verbos-irregulares/',
  '/verbos-irregulares/lista/',
  '/false-friends/',
  '/phrasal-verbs/',
  '/gramatica/',
  '/gramatica/present-perfect/',
  '/gramatica/condicionales/',
  '/gramatica/verbos-modales/',
  '/test-de-nivel/',
  '/cambridge/',
  '/cambridge/b2-first/',
  '/cambridge/c1-advanced/',
  '/pronunciacion/',
  '/fichas/',
  '/fichas/verbos-irregulares-basico/',
  '/fichas/false-friends-intermedio/',
  '/fichas/phrasal-verbs-avanzado/',
  '/fichas/gramatica-voz-pasiva/',
  '/fichas/cambridge-c1-advanced/',
  '/blog/',
  '/blog/diferencia-entre-make-y-do/',
  '/blog/errores-comunes-hispanohablantes-ingles/',
  '/blog/como-aprender-los-verbos-irregulares/',
  '/mi-progreso/',
  '/sobre-mi/',
  '/contacto/',
  '/aviso-legal/',
  '/politica-de-privacidad/',
  '/politica-de-cookies/',
];

for (const path of PAGES) {
  test.describe(`página ${path}`, () => {
    test('tiene título, descripción, canonical y un único h1', async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveTitle(/Inglés Claro/);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{50,}/);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/$/);
      await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
      await expect(page.locator('h1')).toHaveCount(1);
    });

    test('no tiene errores de accesibilidad (WCAG 2.2 AA)', async ({ page }) => {
      await page.goto(path);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        results.violations.map(
          (v) => `${v.id}: ${v.help} → ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
        ),
      ).toEqual([]);
    });

    test('no se sale de la pantalla en horizontal', async ({ page }) => {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflow).toBe(false);
    });
  });
}

test.describe('modo oscuro', () => {
  test.use({ colorScheme: 'dark' });
  for (const path of [
    '/',
    '/verbos-irregulares/',
    '/false-friends/',
    '/phrasal-verbs/',
    '/gramatica/condicionales/',
    '/test-de-nivel/',
    '/cambridge/b2-first/',
    '/pronunciacion/',
    '/fichas/',
    '/fichas/cambridge-b2-first/',
    '/blog/diferencia-entre-make-y-do/',
    '/mi-progreso/',
  ]) {
    test(`${path} cumple el contraste en modo oscuro`, async ({ page }) => {
      await page.goto(path);
      const results = await new AxeBuilder({ page }).withTags(['wcag2aa']).analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
    });
  }
});

test('los títulos de todas las páginas son distintos', async ({ page }) => {
  const titles = new Set<string>();
  for (const path of PAGES) {
    await page.goto(path);
    titles.add(await page.title());
  }
  expect(titles.size).toBe(PAGES.length);
});

test('el enlace «Saltar al contenido» funciona con el teclado', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Saltar al contenido' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#contenido$/);
});

test('la palabra del día se muestra', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.wotd [data-field="word"]')).not.toBeEmpty();
});

test('la página 404 no se indexa', async ({ page }) => {
  const res = await page.goto('/no-existe/');
  expect(res?.status()).toBe(404);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});

test.describe('menú móvil', () => {
  test.use({ viewport: { width: 390, height: 800 } });
  test('se abre, se cierra con Escape y devuelve el foco', async ({ page }) => {
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'Menú' });
    const nav = page.getByRole('navigation', { name: 'Principal' });
    await expect(nav).toBeHidden();
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(nav).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(nav).toBeHidden();
    await expect(toggle).toBeFocused();
  });
});

import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import verbs from '../../src/data/irregular-verbs.json' with { type: 'json' };

const find = (base: string) => verbs.find((v) => v.base === base)!;

async function currentVerb(page: Page) {
  const base = await page.locator('[data-view="quiz"] [data-base]').textContent();
  return find(base!.trim());
}

test.describe('entrenador de verbos irregulares', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/verbos-irregulares/');
  });

  test('modo test: corrige aciertos y fallos y guarda el progreso', async ({ page }) => {
    await page.getByRole('radio', { name: /Test/ }).check();
    await page.getByRole('button', { name: 'Empezar' }).click();

    // Respuesta correcta, enviada con la tecla Intro
    const v1 = await currentVerb(page);
    await page.getByLabel('Past simple').fill(v1.past[0]!);
    await page.getByLabel('Past participle').fill(v1.participle[0]!);
    await page.keyboard.press('Enter');
    await expect(page.getByRole('status').filter({ hasText: '¡Correcto!' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Siguiente' })).toBeFocused();

    // Respuesta incorrecta
    await page.getByRole('button', { name: 'Siguiente' }).click();
    const v2 = await currentVerb(page);
    await page.getByLabel('Past simple').fill('xxxx');
    await page.getByLabel('Past participle').fill('xxxx');
    await page.getByRole('button', { name: 'Comprobar' }).click();
    await expect(page.getByText('No es correcto.')).toBeVisible();
    await expect(page.getByText(`La respuesta es: ${v2.base}`)).toBeVisible();
    await expect(page.getByLabel('Past simple')).toHaveAttribute('aria-invalid', 'true');

    // Terminar muestra resultados y el progreso persiste tras recargar
    await page.getByRole('button', { name: 'Terminar' }).click();
    await expect(page.getByText('1 de 2 correctos (50 %).')).toBeVisible();
    await page.reload();
    await expect(page.locator('[data-stat="practised"]')).toHaveText('2');
    await expect(page.getByRole('radio', { name: /Repaso de fallos/ })).toBeEnabled();
  });

  test('acepta variantes británicas y americanas', async ({ page }) => {
    await page.getByRole('radio', { name: /Test/ }).check();
    await page.getByRole('button', { name: 'Empezar' }).click();
    const v = await currentVerb(page);
    await page.getByLabel('Past simple').fill(v.past.at(-1)!.toUpperCase());
    await page.getByLabel('Past participle').fill(`  ${v.participle.at(-1)!} `);
    await page.keyboard.press('Enter');
    await expect(page.getByText('¡Correcto!')).toBeVisible();
  });

  test('modo estudio: muestra las formas y completa una ronda de 10', async ({ page }) => {
    await page.getByRole('button', { name: 'Empezar' }).click();
    for (let i = 0; i < 10; i++) {
      await page.getByRole('button', { name: 'Mostrar la respuesta' }).click();
      await expect(page.locator('[data-view="study"] [data-answer]')).toBeVisible();
      await page.getByRole('button', { name: i % 2 ? '¡Lo sabía!' : 'No lo sabía' }).click();
    }
    await expect(page.getByText('5 de 10 correctos (50 %).')).toBeVisible();
    await expect(page.locator('[data-stat="practised"]')).toHaveText('10');
  });

  test('contrarreloj: muestra el temporizador', async ({ page }) => {
    await page.getByRole('radio', { name: /Contrarreloj/ }).check();
    await page.getByRole('button', { name: 'Empezar' }).click();
    await expect(page.getByRole('timer')).toBeVisible();
    await expect(page.getByLabel('Past simple')).toBeFocused();
  });

  test('el ejercicio en marcha no tiene errores de accesibilidad', async ({ page }) => {
    await page.getByRole('radio', { name: /Test/ }).check();
    await page.getByRole('button', { name: 'Empezar' }).click();
    await page.getByLabel('Past simple').fill('xxxx');
    await page.getByRole('button', { name: 'Comprobar' }).click();
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });
});

test('lista de verbos: filtra por texto, nivel y patrón', async ({ page }) => {
  await page.goto('/verbos-irregulares/lista/');
  const rows = page.locator('tbody tr:visible');
  await expect(rows).toHaveCount(verbs.length);
  await page.getByLabel('Buscar').fill('bought');
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText('comprar');
  await page.getByLabel('Buscar').fill('');
  await page.getByLabel('Patrón').selectOption('AAA');
  await page.getByLabel('Nivel').selectOption('basico');
  const count = await rows.count();
  expect(count).toBeGreaterThan(0);
  await expect(rows.filter({ hasText: 'put' }).first()).toBeVisible();
  await page.getByLabel('Buscar').fill('zzzz');
  await expect(page.getByText('No hay ningún verbo que coincida')).toBeVisible();
});

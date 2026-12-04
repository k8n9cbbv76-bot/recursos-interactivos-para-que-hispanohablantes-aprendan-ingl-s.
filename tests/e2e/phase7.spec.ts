import { test, expect } from '@playwright/test';
import b2Part2 from '../../src/data/cambridge/b2-first-parte-2.json' with { type: 'json' };
import c1Part4 from '../../src/data/cambridge/c1-advanced-parte-4.json' with { type: 'json' };
import minimalPairs from '../../src/data/minimal-pairs.json' with { type: 'json' };

test.describe('Cambridge', () => {
  test('la portada enlaza a los dos exámenes', async ({ page }) => {
    await page.goto('/cambridge/');
    await expect(page.locator('main a[href="/cambridge/b2-first/"]').first()).toBeVisible();
    await expect(page.locator('main a[href="/cambridge/c1-advanced/"]').first()).toBeVisible();
  });

  test('B2 First: corrige el open cloze y guarda el resultado', async ({ page }) => {
    await page.goto('/cambridge/b2-first/');
    await expect(page.locator('[data-grammar-exercise]')).toHaveCount(4);
    const ex = page.locator('#b2-first-parte-2');
    const inputs = ex.locator('input.gap');
    for (let i = 0; i < b2Part2.items.length; i++) {
      await inputs.nth(i).fill((b2Part2.items[i] as { answers: string[] }).answers[0]!);
    }
    await ex.locator('[data-check]').click();
    const total = b2Part2.items.length;
    await expect(ex.locator('[data-score]')).toContainText(`${total} de ${total}`);
    const saved = await page.evaluate(() => localStorage.getItem('ic-cambridge'));
    expect(saved).toContain('b2-first-parte-2');
    // y cuenta para la gamificación
    const progress = await page.evaluate(() => localStorage.getItem('ic-progress'));
    expect(progress).toContain('cambridge:b2-first-parte-2');
  });

  test('B2 First: la parte 1 es de elección múltiple', async ({ page }) => {
    await page.goto('/cambridge/b2-first/');
    const ex = page.locator('#b2-first-parte-1');
    await ex.getByRole('radiogroup').first().getByText('keep', { exact: true }).click();
    await ex.locator('[data-check]').click();
    await expect(ex.locator('.verdict').first()).toHaveText(/Correcto/);
  });

  test('C1 Advanced: las transformaciones aceptan respuestas alternativas', async ({ page }) => {
    await page.goto('/cambridge/c1-advanced/');
    const ex = page.locator('#c1-advanced-parte-4');
    await expect(ex.locator('.keyword').first()).toHaveText(new RegExp(c1Part4.items[0]!.keyword!));
    await ex.locator('input.gap').first().fill('Never had I seen');
    await ex.locator('[data-check]').click();
    await expect(ex.locator('.verdict').first()).toHaveText(/Correcto/);
  });
});

test.describe('pronunciación', () => {
  const ipaToWord = new Map(
    minimalPairs.contrasts.flatMap((c) =>
      c.pairs.flatMap((p) => [
        [`/${p.a.ipa}/`, p.a.word],
        [`/${p.b.ipa}/`, p.b.word],
      ]),
    ),
  );

  test('la tabla tiene los 44 sonidos', async ({ page }) => {
    await page.goto('/pronunciacion/');
    await expect(page.locator('table.phonemes tbody tr')).toHaveCount(44);
  });

  test('una ronda en modo IPA, acertando todo', async ({ page }) => {
    await page.goto('/pronunciacion/');
    const quiz = page.locator('[data-mp-quiz]');
    await quiz.locator('#mpq-contrast').selectOption('i-ii');
    await quiz.locator('#mpq-mode').selectOption('ipa');
    await quiz.getByRole('button', { name: 'Empezar' }).click();
    const size = minimalPairs.contrasts.find((c) => c.id === 'i-ii')!.pairs.length;
    for (let i = 0; i < size; i++) {
      const ipa = (await quiz.locator('[data-ipa]').textContent())!;
      await quiz
        .locator('[data-options] button', { hasText: new RegExp(`^${ipaToWord.get(ipa)}$`) })
        .click();
      await expect(quiz.locator('[data-feedback] .verdict')).toHaveText('¡Correcto!');
      await quiz.locator('[data-next]').click();
    }
    await expect(quiz.locator('[data-results-title]')).toHaveText(`${size} de ${size}`);
    await page.reload();
    await expect(page.locator('[data-stat="rounds"]')).toHaveText('1');
  });
});

test.describe('fichas', () => {
  test('el índice enlaza a todas las fichas', async ({ page }) => {
    await page.goto('/fichas/');
    // 3 de verbos + 3 de false friends + 3 de phrasal verbs + 8 de gramática + 2 de Cambridge
    await expect(page.locator('.ws-list a')).toHaveCount(19);
  });

  test('una ficha tiene botón de imprimir y soluciones aparte', async ({ page }) => {
    await page.goto('/fichas/verbos-irregulares-basico/');
    await expect(page.getByRole('button', { name: /Imprimir/ })).toBeVisible();
    await expect(page.locator('.sheet-table tbody tr')).toHaveCount(20);
    await expect(page.locator('.answers li')).toHaveCount(20);
  });

  test('al imprimir solo sale la hoja (sin cabecera, pie ni botones)', async ({ page }) => {
    await page.goto('/fichas/cambridge-b2-first/');
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.site-header')).toBeHidden();
    await expect(page.locator('.site-footer')).toBeHidden();
    await expect(page.locator('.screen-intro')).toBeHidden();
    await expect(page.locator('.sheet').first()).toBeVisible();
    await expect(page.locator('.answers')).toHaveCSS('break-before', 'page');
  });
});

test('«Mi progreso» muestra Cambridge y Pronunciación', async ({ page }) => {
  await page.goto('/mi-progreso/');
  await expect(page.locator('[data-tool="cambridge"]')).toBeVisible();
  await expect(page.locator('[data-tool="pronunciacion"]')).toBeVisible();
});

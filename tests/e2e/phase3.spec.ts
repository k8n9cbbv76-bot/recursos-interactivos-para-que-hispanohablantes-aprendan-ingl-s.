import { test, expect } from '@playwright/test';
import phrasalVerbs from '../../src/data/phrasal-verbs.json' with { type: 'json' };
import levelBank from '../../src/data/level-test.json' with { type: 'json' };
import conditionals from '../../src/data/grammar-exercises/condicionales.json' with { type: 'json' };

test.describe('phrasal verbs', () => {
  test('el buscador filtra por verbo y por texto, y lee ?verbo= de la URL', async ({ page }) => {
    await page.goto('/phrasal-verbs/?verbo=get');
    const cards = page.locator('[data-pv-list] .card:visible');
    const gets = phrasalVerbs.filter((p) => p.verb === 'get').length;
    await expect(page.locator('#pvl-verb')).toHaveValue('get');
    await expect(cards).toHaveCount(gets);
    await page.locator('#pvl-verb').selectOption('');
    await page.getByLabel('Buscar').fill('superar');
    await expect(cards.filter({ hasText: 'get over' })).toHaveCount(1);
  });

  test('una ronda completa guarda las estadísticas', async ({ page }) => {
    await page.goto('/phrasal-verbs/');
    const quiz = page.locator('[data-pv-quiz]');
    await quiz.getByRole('button', { name: 'Empezar' }).click();
    for (let i = 0; i < 10; i++) {
      await quiz.locator('[data-options] button').first().click();
      await expect(quiz.locator('[data-feedback] .verdict')).toBeVisible();
      await quiz.locator('[data-next]').click();
    }
    await expect(quiz.locator('[data-results-summary]')).toHaveText(/de 10 correctas/);
    await page.reload();
    await expect(page.locator('[data-stat="rounds"]')).toHaveText('1');
  });
});

test.describe('gramática', () => {
  test('el ejercicio corrige, puntúa y se puede repetir', async ({ page }) => {
    await page.goto('/gramatica/condicionales/');
    const ex = page.locator('[data-grammar-exercise]');
    // Respondemos bien solo la primera pregunta (un hueco)
    const answer = conditionals.items[0]?.answers?.[0];
    if (!answer) throw new Error('la primera pregunta debería ser un hueco');
    await ex.locator('input.gap').first().fill(answer);
    await ex.locator('[data-check]').click();
    const total = conditionals.items.length;
    await expect(ex.locator('[data-score]')).toContainText(`1 de ${total}`);
    await expect(ex.locator('.explanation:visible')).toHaveCount(total);
    await ex.locator('[data-retry]').click();
    await expect(ex.locator('input.gap').first()).toHaveValue('');
    await expect(ex.locator('[data-score]')).toBeEmpty();
  });

  test('el índice enlaza a todos los temas', async ({ page }) => {
    await page.goto('/gramatica/');
    await expect(page.locator('main a[href^="/gramatica/"]')).toHaveCount(8);
  });
});

test.describe('test de nivel', () => {
  test('40 preguntas hasta el resultado, que se guarda', async ({ page }) => {
    await page.goto('/test-de-nivel/');
    await page.getByRole('button', { name: 'Empezar el test' }).click();
    for (let i = 0; i < 40; i++) {
      await expect(page.locator('[data-progress]')).toHaveText(`${i + 1} de 40`);
      const prompt = await page.locator('[data-prompt]').textContent();
      const q = levelBank.find((x) => x.prompt === prompt)!;
      // Acertamos hasta B1 y no sabemos nada por encima
      const pick = ['A1', 'A2', 'B1'].includes(q.level) ? q.answer : 'No lo sé';
      await page
        .locator('[data-options] button')
        .filter({ hasText: new RegExp(`^${pick.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) })
        .click();
    }
    await expect(page.locator('[data-result-level]')).toHaveText('B1');
    await expect(page.locator('[data-recs] a').first()).toBeVisible();
    await page.reload();
    await expect(page.locator('[data-last-result]')).toContainText('B1');
  });
});

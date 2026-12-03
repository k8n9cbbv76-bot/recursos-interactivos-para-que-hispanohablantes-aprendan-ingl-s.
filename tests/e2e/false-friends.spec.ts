import { test, expect } from '@playwright/test';
import data from '../../src/data/false-friends.json' with { type: 'json' };

test.describe('false friends', () => {
  test('quiz completo con aciertos, trampa y resultados', async ({ page }) => {
    await page.goto('/false-friends/');
    await page.getByRole('button', { name: 'Empezar el quiz' }).click();
    for (let i = 0; i < 10; i++) {
      const word = (await page.locator('[data-word]').textContent())!.replace(/[«»?]/g, '');
      const prompt = await page.locator('[data-prompt]').textContent();
      const item = prompt!.includes('significa')
        ? data.find((f) => f.en === word)!
        : data.find((f) => f.looksLike === word)!;
      const correct = prompt!.includes('significa') ? item.meaning : item.toSay;
      const trap = prompt!.includes('significa') ? item.looksLike : item.en;
      // Acertamos las pares y caemos en la trampa en las impares
      const choice = i % 2 === 0 ? correct : trap;
      await page.locator('[data-options] button', { hasText: choice }).first().click();
      await expect(
        page.getByText(i % 2 === 0 ? '¡Correcto!' : '¡Has caído en la trampa!'),
      ).toBeVisible();
      await page.locator('[data-next]').click();
    }
    await expect(page.getByText('5 de 10 correctas.')).toBeVisible();
    await page.reload();
    await expect(page.locator('[data-stat="quizzes"]')).toHaveText('1');
    await expect(page.locator('[data-stat="best"]')).toHaveText('5 / 10');
    await expect(page.getByText(/Incluirá primero los 5 false friends/)).toBeVisible();
  });

  test('las fichas se filtran en inglés y en español (sin acentos)', async ({ page }) => {
    await page.goto('/false-friends/');
    const cards = page.locator('[data-ff-cards] .card:visible');
    await expect(cards).toHaveCount(data.length);
    await page.getByLabel('Buscar en inglés o en español').fill('embarazada');
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toContainText('embarrassed');
    await page.getByLabel('Buscar en inglés o en español').fill('exito');
    await expect(cards.filter({ hasText: 'exit' }).first()).toBeVisible();
  });
});

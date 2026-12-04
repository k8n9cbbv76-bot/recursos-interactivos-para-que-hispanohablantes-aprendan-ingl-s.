import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const readProgress = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('ic-progress') ?? 'null')?.data);

test.describe('gamificación', () => {
  test('responder suma puntos, da la primera medalla y aparece en «Mi progreso»', async ({
    page,
  }) => {
    await page.goto('/false-friends/');
    await page.getByRole('button', { name: 'Empezar el quiz' }).click();
    await page.locator('[data-options] button').first().click();
    await expect(page.locator('#ic-toasts')).toContainText('Medalla: Primer paso');
    await expect(page.locator('#ic-xp')).toHaveText(/^\+\d+ XP$/);
    const progress = await readProgress(page);
    expect(progress.totals.answers).toBe(1);
    expect(progress.tools['false-friends'].answers).toBe(1);

    await page.goto('/mi-progreso/');
    await expect(page.locator('[data-stat="answers"]')).toHaveText('1');
    await expect(page.locator('[data-stat="streak"]')).toHaveText('1 día');
    await expect(page.locator('[data-badge="primer-paso"]')).toHaveClass(/unlocked/);
    await expect(page.locator('[data-tool="false-friends"] [data-field="answers"]')).toHaveText(
      '1',
    );
    await expect(page.locator('[data-empty]')).toBeHidden();

    await page.goto('/');
    await expect(page.locator('[data-pc-goal]')).toHaveText('Hoy: 1 de 20 preguntas');
  });

  test('sin progreso muestra el aviso para empezar y no tiene errores de accesibilidad', async ({
    page,
  }) => {
    await page.goto('/mi-progreso/');
    await expect(page.locator('[data-empty]')).toBeVisible();
    await expect(page.locator('.badge.unlocked')).toHaveCount(0);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });

  test('el objetivo diario se puede cambiar y se guarda', async ({ page }) => {
    await page.goto('/mi-progreso/');
    await page.getByLabel('Mi objetivo diario').selectOption('40');
    await expect(page.locator('[data-goal-text]')).toHaveText('0 de 40 preguntas');
    await page.reload();
    await expect(page.getByLabel('Mi objetivo diario')).toHaveValue('40');
  });

  test('copia de seguridad: descargar, borrar y volver a cargar', async ({ page }) => {
    await page.goto('/mi-progreso/');
    await page.evaluate(() => {
      localStorage.setItem(
        'ic-progress',
        JSON.stringify({
          v: 1,
          data: {
            xp: 640,
            totals: { answers: 80, correct: 60 },
            tools: {},
            days: {},
            bestStreak: 7,
            run: 0,
            bestRun: 0,
            dailyGoal: 20,
            badges: { 'racha-7': Date.now() },
          },
        }),
      );
    });
    await page.reload();
    await expect(page.locator('[data-stat="xp"]')).toHaveText('640');

    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Descargar copia' }).click();
    const file = await (await download).path();

    page.once('dialog', (d) => d.accept());
    await page.getByRole('button', { name: 'Borrar todo mi progreso' }).click();
    await expect(page.locator('[data-stat="xp"]')).toHaveText('0');

    page.once('dialog', (d) => d.accept());
    await page.locator('[data-import]').setInputFiles(file);
    await expect(page.locator('[data-backup-status]')).toHaveText('Copia cargada correctamente.');
    await expect(page.locator('[data-stat="xp"]')).toHaveText('640');
    await expect(page.locator('[data-badge="racha-7"]')).toHaveClass(/unlocked/);
  });

  test('el botón de compartir copia el mensaje si no hay menú de compartir', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.addInitScript(() => {
      // Simulamos un navegador de escritorio sin «navigator.share».
      Object.defineProperty(navigator, 'share', { value: undefined });
    });
    await page.goto('/mi-progreso/');
    await page.getByRole('button', { name: 'Compartir mi progreso' }).click();
    await expect(page.getByText('¡Copiado!')).toBeVisible();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain('Inglés Claro');
    expect(copied).toContain('/mi-progreso/');
  });
});

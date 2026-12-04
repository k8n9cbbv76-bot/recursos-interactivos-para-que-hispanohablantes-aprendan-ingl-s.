import { test, expect } from '@playwright/test';
import { ADS } from '../../src/config/ads';
import { ANALYTICS } from '../../src/config/analytics';

const THIRD_PARTY =
  /googlesyndication|googletagmanager|google-analytics|doubleclick|cloudflareinsights|fundingchoices/;
const configured = Boolean(
  ADS.publisherId || ANALYTICS.ga4MeasurementId || ANALYTICS.cloudflareToken,
);

test.describe('publicidad y analítica sin configurar', () => {
  test.skip(configured, 'Solo aplica mientras los ID estén vacíos');

  for (const path of [
    '/',
    '/false-friends/',
    '/gramatica/condicionales/',
    '/blog/diferencia-entre-make-y-do/',
  ]) {
    test(`${path} no contacta con Google ni Cloudflare ni pinta huecos`, async ({ page }) => {
      const requests: string[] = [];
      page.on('request', (r) => THIRD_PARTY.test(r.url()) && requests.push(r.url()));
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      expect(requests).toEqual([]);
      await expect(page.locator('.ad, ins.adsbygoogle')).toHaveCount(0);
      expect(await page.evaluate(() => 'dataLayer' in window)).toBe(false);
    });
  }

  test('ads.txt existe y explica qué hacer', async ({ request }) => {
    const res = await request.get('/ads.txt');
    expect(res.status()).toBe(200);
    expect(await res.text()).toMatch(/^# .*src\/config\/ads\.ts/);
  });
});

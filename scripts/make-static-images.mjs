// Genera public/og-default.png (1200×630) y public/apple-touch-icon.png (180×180)
// a partir de HTML. Ejecútalo con: node scripts/make-static-images.mjs
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';

const logo = readFileSync(new URL('../public/favicon.svg', import.meta.url), 'utf8');
const browser = await chromium.launch();

const og = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await og.setContent(`<!doctype html><html><body style="margin:0">
<div style="width:1200px;height:630px;box-sizing:border-box;padding:80px 90px;background:#fbf7ef;
  background-image:repeating-linear-gradient(to bottom,transparent 0 52px,#e6dcc6 52px 53px);
  font-family:Georgia,serif;color:#1e2a4a;position:relative;overflow:hidden">
  <div style="position:absolute;left:60px;top:0;bottom:0;width:3px;background:#e8a29c"></div>
  <div style="display:flex;align-items:center;gap:28px">
    <div style="width:150px;height:150px">${logo}</div>
    <div style="font-size:92px;font-weight:700;letter-spacing:-2px">Inglés <span style="background:linear-gradient(transparent 58%,#f6de7a 58%,#f6de7a 92%,transparent 92%)">Claro</span></div>
  </div>
  <p style="font-size:46px;line-height:1.3;margin:48px 0 0;max-width:960px">El inglés, explicado en español y sin rodeos.</p>
  <p style="font-family:Arial,sans-serif;font-size:30px;color:#b3261e;font-weight:700;margin-top:36px">Verbos irregulares · False friends · Phrasal verbs · Gramática</p>
</div></body></html>`);
await og.screenshot({ path: 'public/og-default.png' });

const icon = await browser.newPage({ viewport: { width: 180, height: 180 } });
await icon.setContent(`<!doctype html><html><body style="margin:0;background:#fbf7ef">
<div style="width:180px;height:180px;display:grid;place-items:center"><div style="width:150px;height:150px">${logo}</div></div></body></html>`);
await icon.screenshot({ path: 'public/apple-touch-icon.png' });

await browser.close();
console.log('Imágenes generadas en /public');

/**
 * Busca enlaces internos rotos en dist/ (la web ya generada).
 * Recorre la web desde la portada y, además, revisa cada artículo del blog:
 * así también se comprueban los borradores, que no están enlazados desde ninguna página.
 * Uso: npm run check:links (después de npm run build)
 */
import { existsSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const blogDir = 'dist/blog';
const posts = existsSync(blogDir)
  ? readdirSync(blogDir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && existsSync(`${blogDir}/${d.name}/index.html`))
      .map((d) => `blog/${d.name}/index.html`)
  : [];

const run = (args) =>
  spawnSync('npx', ['linkinator', ...args, '--config', 'linkinator.config.json'], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  }).status ?? 1;

// 1) Toda la web, siguiendo los enlaces desde la portada.
let status = run(['dist']);
// 2) Cada artículo del blog por separado (los borradores no están enlazados).
if (posts.length) status ||= run(['--server-root', 'dist', ...posts]);
process.exit(status);

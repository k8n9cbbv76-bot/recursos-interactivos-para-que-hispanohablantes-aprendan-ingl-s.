---
name: publicar-articulo
description: Publica en Inglés Claro un borrador del blog que David ya ha aprobado («publícalo»), con todas las comprobaciones, commit, push y pull request. Úsala cuando diga «publícalo», «publica el artículo de…» o pida pasar un borrador a publicado. También sirve para publicar un tema de gramática que esté en borrador.
---

# Publicar un artículo aprobado

Sigue `CLAUDE.md`. Recuerda: David acepta los PR desde el iPad; él pulsa el botón, tú no unes nada.

## 1. Preparar la rama

```bash
git fetch origin main <rama-de-trabajo>
git status -sb
git merge --ff-only origin/main   # la rama debe partir de lo último de main
```

La rama de trabajo es la que indiquen las instrucciones de la sesión. Si el merge no es
fast-forward, investiga antes de seguir; nunca fuerces.

## 2. Identificar el artículo

- Si hay duda de cuál es, lista los borradores: `grep -l "^draft: true" src/content/blog/*.mdx`.
- Aplica los cambios que David haya pedido en la conversación (y solo esos).
- Relee el archivo buscando erratas: espacios perdidos junto a `</em>` o `</strong>` dentro de
  `<Mistake>`, comillas sin cerrar, cifras sin comprobar. Corrige y díselo.

## 3. Cambiar el estado

- `draft: true` → `draft: false`.
- `pubDate` → la fecha de hoy (`YYYY-MM-DD`).
- Si el artículo ya estaba publicado y solo se corrige: deja `pubDate` y añade o actualiza
  `updated` con la fecha de hoy.
- Primer artículo publicado de todos: comprueba que el Blog esté `available: true` en
  `src/config/navigation.ts`.
- En `docs/lista-para-adsense.md` (paso 6), actualiza la nota de artículos publicados con el
  título corto y la fecha.

## 4. Comprobaciones (todas)

```bash
npm run format && npm run build && npm test && npm run check:links && npm run check:seo
npm run test:e2e -- --trace off
```

Después del build, busca asteriscos sueltos en las páginas (negritas o cursivas mal escritas que
se ven en la web; ya pasó en tres temas de gramática y en un artículo). No debe salir nada:

```bash
for f in $(find dist -name index.html); do sed -e 's/<script.*<\/script>//g' "$f" \
  | grep -oE '[^<>]{0,25}\*[^<>]{0,25}' | grep -v '_ga_' | sed "s|^|$f: |"; done
```

Problemas ya conocidos:

- **«Process from config.webServer exited early»**: `astro preview` puede quedarse ejecutándose en
  segundo plano (o arrancar así y salir enseguida). Arranca o reutiliza el servidor y vuelve a
  lanzar los e2e, que lo reaprovechan (`reuseExistingServer`):
  `npx astro preview --port 4321; npm run test:e2e -- --trace off; npx astro preview stop`.
- **Un test e2e que busca un texto falla con «strict mode violation»**: al publicar, el artículo
  aparece en tarjetas de «artículos relacionados» de otras páginas y el texto sale dos veces.
  Acota el localizador (no borres el test).
- El número de e2e cambia al publicar: hay tests generados por cada borrador. Es normal.

No sigas si algo falla. Nunca desactives ni borres un test para que pase.

## 5. Commit, push y pull request

- Mensaje en español: `Publica el artículo «<título corto>» en el blog` y una lista de lo que
  cambia. Termina con las líneas de atribución que indiquen las instrucciones de la sesión.
- Push con `git push -u origin <rama>`, reintentando hasta 4 veces si falla la red.
- Crea el PR hacia `main` con `gh api repos/{owner}/{repo}/pulls` (título igual que el commit;
  cuerpo con «## Qué cambia» y «## Comprobaciones» con las cifras reales: tests unitarios, e2e,
  páginas de check:seo y del sitemap).

## 6. Explicárselo a David

- El enlace al PR y: «Pulsa **Merge pull request** y después **Confirm merge**. En uno o dos
  minutos Cloudflare lo publica».
- Qué cambia en la web, en dos o tres frases, y cualquier corrección que hayas hecho por tu cuenta.
- Cómo verlo: `https://aprendeinglesclaro.com/blog/<slug>/`. Si dice que no se ve, comprueba con
  `gh api` que el PR está unido y que el check «Cloudflare Pages» de `main` está en `success`; si
  es así, es la caché de Safari (recargar).
- Recuérdale el ritmo (unos 2 artículos por semana) y cuál sería el siguiente borrador.

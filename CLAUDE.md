# CLAUDE.md · Convenciones del proyecto «Inglés Claro»

Web educativa estática (Astro + TypeScript) para hispanohablantes que aprenden inglés.
Se monetiza con Google AdSense y se publica en Cloudflare Pages. El propietario (David) no programa:
explica las decisiones técnicas en español y con palabras sencillas.

## Forma de trabajar

- Se trabaja por fases (ver README → «Hoja de ruta»). Al terminar cada fase: commit, resumen y
  cómo verlo en el navegador.
- Pregunta antes de cualquier decisión importante o difícil de deshacer (dependencias nuevas
  pesadas, cambios de URL, de dominio o de proveedor).
- Todo el texto visible, los comentarios del código y los mensajes de commit van en **español**.
  Los nombres de variables y funciones, en inglés.

## Comandos

| Comando               | Qué hace                                                                             |
| --------------------- | ------------------------------------------------------------------------------------ |
| `npm run dev`         | Servidor local en http://localhost:4321                                              |
| `npm run build`       | Comprueba tipos (`astro check`) y genera `dist/`                                     |
| `npm test`            | Tests unitarios (Vitest, `tests/unit`)                                               |
| `npm run test:e2e`    | Tests de extremo a extremo (Playwright, `tests/e2e`). Necesita `npm run build` antes |
| `npm run check:links` | Busca enlaces internos rotos en `dist/`                                              |
| `npm run check:seo`   | Auditoría SEO de todas las páginas de `dist/` (títulos ≤ 60, h1, sitemap…)           |
| `npm run format`      | Formatea el código con Prettier                                                      |

Antes de hacer commit: `npm run format && npm run build && npm test && npm run check:links && npm run check:seo && npm run test:e2e`.

## Estructura

- `src/config/` · configuración editable por el propietario (`site.ts`, `navigation.ts`, `blog.ts`, `ads.ts`,
  `analytics.ts`). Un único sitio para cada ajuste.
- `src/data/*.json` · datos de ejercicios, separados del código para que se puedan ampliar sin
  programar. Cada archivo debe tener un test que valide su forma.
- `src/content/` · artículos y temas de gramática en Markdown/MDX. Esquemas en
  `src/content.config.ts` (loader `glob`, `z` de `astro/zod`). Cada tema
  `src/content/grammar/<slug>.mdx` tiene su ejercicio en `src/data/grammar-exercises/<slug>.json`
  (un test unitario lo comprueba). En el MDX, los errores típicos van con `<Mistake>`.
- `src/lib/` · lógica pura en TypeScript, sin acceso al DOM, **siempre con tests unitarios**.
- `src/utils/` · código que depende de Astro (lectura de colecciones en `content.ts`, imágenes OG
  en `og-image.ts`). Se prueba con los tests e2e.
- `docs/` · documentos para el propietario: `lista-para-adsense.md` (pasos para publicar),
  `anuncios-y-analitica.md`, `ideas-para-el-blog.md` y `auditoria-final.md`.
- `src/components/`, `src/layouts/` · componentes `.astro`. Las herramientas usan `ToolLayout`
  (herramienta + texto explicativo + FAQ + enlaces relacionados) y los estilos comunes de
  `src/styles/tools.css`. JavaScript de cliente solo en
  `<script>` dentro de componentes interactivos (sin frameworks de UI).
- `src/pages/` · una ruta por archivo. URLs en español, minúsculas, sin acentos y con barra
  final (`/gramatica/estilo-indirecto/`).
- `public/` · archivos servidos tal cual (`_headers`, favicon, imágenes OG).
- `scripts/` · utilidades de mantenimiento (p. ej. `make-static-images.mjs`).

## Reglas de SEO

- Toda página usa `BaseLayout` (o un layout derivado) y pasa `title` (≤ 60 caracteres) y
  `description` (50–165) **únicos**. El título no incluye el nombre de la web: `buildTitle()` lo
  añade. `npm run check:seo` lo comprueba en todas las páginas.
- Las páginas no indexables (borradores, «gracias», 404) usan `noindex` y se excluyen del sitemap
  en `astro.config.mjs`.
- Datos estructurados con el componente `JsonLd`; `Breadcrumbs` y `FAQ` generan los suyos.
- Cada herramienta lleva texto explicativo útil y una sección `FAQ`, no solo el ejercicio.
- Un solo `<h1>` por página.
- Imágenes OG automáticas: `BaseLayout` usa `/og/<ruta>.png` si la página está en
  `getOgEntries()` (`src/utils/content.ts`); si añades una sección o tipo de página nuevo, añádela
  allí. Se generan con satori + resvg en `src/pages/og/[...slug].png.ts`.
- Blog: los borradores (`draft: true`) se generan con `noindex` y aviso, pero no salen en
  listados, RSS ni sitemap (`astro.config.mjs` lee los archivos). En `npm run dev` sí se listan.
  Las páginas de etiquetas llevan `noindex` y están fuera del sitemap. Solo se enlaza a
  categorías y etiquetas que tienen página.
- Enlazado interno: el campo `related` de cada artículo enlaza a herramientas o temas, y esas
  páginas muestran a su vez los artículos que las citan (`RelatedPosts`).

## Diseño y accesibilidad (WCAG 2.2 AA)

- Dirección visual «Cuaderno de clase». Usa siempre las variables CSS de
  `src/styles/global.css`; no escribas colores sueltos.
- Para texto usa `--error` y `--correct` (contraste ≥ 4,5:1). `--red-pen` y `--highlight` solo son
  decorativos o para texto grande.
- Modo oscuro automático con `prefers-color-scheme`. Comprueba siempre los dos modos.
- Animaciones cortas y siempre desactivables con `prefers-reduced-motion` (regla global ya creada).
- Objetivos táctiles ≥ 44 px, foco visible, `lang="en"` en cualquier texto en inglés, texto
  alternativo en imágenes.
- Los tests e2e pasan axe-core en cada página: añade cada página nueva importante a `PAGES` en
  `tests/e2e/pages.spec.ts`.

## Anuncios y analítica

- Configuración en `src/config/ads.ts` y `src/config/analytics.ts`; guía para el propietario en
  `docs/anuncios-y-analitica.md`. Sin ID de editor no se escribe nada (ni scripts ni huecos);
  un test e2e (`ads.spec.ts`) lo comprueba.
- Huecos con `<AdSlot placement="…" />` (altura reservada, CLS ≈ 0). Nunca cerca de botones de
  ejercicios ni tapando contenido. En MDX del blog: `<Anuncio />`. En `npm run dev` se ven
  recuadros de vista previa.
- `ThirdPartyHead` (en `BaseLayout`): Consent Mode v2 con todo denegado por defecto, AdSense
  (trae el mensaje de consentimiento de Google, TCF) y Cloudflare. GA4 lo carga `Ga4Loader` solo
  cuando `__tcfapi` confirma el consentimiento (`src/lib/consent.ts`). `ads.txt` se genera solo.
- Si añades otro servicio con cookies, añádelo a la tabla de la Política de cookies.

## Almacenamiento local

- Todas las claves de `localStorage` empiezan por `ic-` (así se documenta en la Política de
  cookies). Nada de datos personales.

## Rendimiento

- Objetivo Lighthouse ≥ 95 en todas las categorías, móvil y escritorio.
- Fuentes autoalojadas vía `@fontsource` (solo subconjunto latino). Imágenes con `astro:assets`
  (AVIF/WebP).

## Herramientas interactivas

- La lógica vive en `src/lib/` (corrección de respuestas `answers.ts`, repetición espaciada
  `srs.ts`, guardado `storage.ts`) y se reutiliza en todas las herramientas.
- Cada respuesta emite el evento `ic:answer` (`src/scripts/feedback.ts`) para la gamificación.
- Microanimaciones con `animate()`; las clases `.anim-correct` y `.anim-wrong` están en `tools.css`.
- Gamificación: `src/lib/gamification.ts` (lógica pura) y `src/scripts/progress.ts` (escucha
  `ic:answer`, guarda en `ic-progress`, muestra avisos y emite `ic:progress`). Los avisos van en
  `ProgressToasts` (incluido en `BaseLayout`); sin transparencias en animaciones de texto (axe
  mide el contraste a mitad de animación). Nunca cambies el `id` de una medalla.
- Compartir: componente `ShareButton` (Web Share API; si no hay, copia al portapapeles). El texto
  se cambia desde el script con `data-share-text`.
- `/mi-progreso/` lleva `noindex` y está fuera del sitemap.
- Botones de audio: componente `SpeakButton` (Web Speech API, se ocultan si no hay soporte).
- Las tablas y fichas se generan en el HTML (buenas para SEO) y el JavaScript solo filtra.
- `GrammarExercise` sirve también para Cambridge: props `tool`, `store` y `sectionId` (único si
  hay varios en la página). Los ejercicios de Cambridge son la colección `cambridge`
  (`src/data/cambridge/<examen>-parte-<n>.json`, mismo esquema que gramática; la parte 4 usa
  `context` y `keyword`). La estructura de los exámenes está en `src/data/cambridge-exams.json`.
- Pronunciación: `src/lib/pronunciation.ts` (rondas de pares mínimos) y datos en
  `phonemes.json` y `minimal-pairs.json`. Emite `ic:answer` con `pronunciacion`.
- Fichas imprimibles: lógica pura en `src/lib/worksheets.ts` (semilla fija por ficha), catálogo
  en `src/utils/worksheets.ts`, página `src/pages/fichas/[slug].astro`. Las reglas de impresión
  comunes (`@media print`) están al final de `global.css`; usa `.no-print` para ocultar algo
  al imprimir.

## Skills del proyecto (`.claude/skills/`)

Recetas paso a paso para las tareas que se repiten. Se usan cuando David pide esa tarea (o escribe
`/<nombre>`); no hacen nada por sí solas. Si un procedimiento cambia o algo sale mal, actualiza la
skill correspondiente.

| Skill                 | Para qué                                                               |
| --------------------- | ---------------------------------------------------------------------- |
| `articulo-blog`       | Escribir un borrador del blog y presentárselo a David en el chat       |
| `publicar-articulo`   | Publicar un borrador aprobado: comprobaciones, commit, push y PR       |
| `revision-filologica` | Revisión lingüística y didáctica del contenido, con informe para David |
| `tema-gramatica`      | Añadir un tema de gramática completo (MDX + ejercicio JSON)            |

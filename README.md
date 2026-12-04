# Inglés Claro

Web educativa gratuita para hispanohablantes que aprenden inglés: ejercicios interactivos,
gramática explicada en español y preparación de exámenes. Hecha con [Astro](https://astro.build),
publicada en Cloudflare Pages y monetizada con Google AdSense.

---

> **¿Por dónde empiezo?** Lee **`docs/lista-para-adsense.md`**: son los pasos, en orden, para
> publicar la web con tu dominio y solicitar AdSense.

## 1. Ver la web en tu ordenador

Solo necesitas instalar una vez **Node.js 22** (descárgalo de <https://nodejs.org>, versión «LTS»).

```bash
npm install      # descarga las dependencias (solo la primera vez o si cambian)
npm run dev      # arranca la web en modo desarrollo
```

Abre <http://localhost:4321> en el navegador. Cada vez que guardes un archivo, la página se
actualiza sola. Para pararlo, pulsa `Ctrl + C` en la terminal.

Para ver la versión final, exactamente como se publicará:

```bash
npm run build    # genera la web en la carpeta dist/
npm run preview  # la sirve en http://localhost:4321
```

## 2. Dónde está cada cosa

| Quiero cambiar…                              | Archivo                             |
| -------------------------------------------- | ----------------------------------- |
| Nombre de la web, dominio, mis datos legales | `src/config/site.ts`                |
| Secciones del menú y de la portada           | `src/config/navigation.ts`          |
| Palabras del día                             | `src/data/words-of-the-day.json`    |
| Verbos irregulares                           | `src/data/irregular-verbs.json`     |
| False friends                                | `src/data/false-friends.json`       |
| Phrasal verbs                                | `src/data/phrasal-verbs.json`       |
| Temas de gramática (explicación)             | `src/content/grammar/*.mdx`         |
| Ejercicios de cada tema de gramática         | `src/data/grammar-exercises/*.json` |
| Preguntas del test de nivel                  | `src/data/level-test.json`          |
| Exámenes Cambridge (estructura y notas)      | `src/data/cambridge-exams.json`     |
| Ejercicios de Use of English                 | `src/data/cambridge/*.json`         |
| Sonidos del inglés (tabla IPA)               | `src/data/phonemes.json`            |
| Pares mínimos de pronunciación               | `src/data/minimal-pairs.json`       |
| Fichas imprimibles (qué fichas hay)          | `src/utils/worksheets.ts`           |
| Artículos del blog                           | `src/content/blog/*.mdx`            |
| Categorías del blog                          | `src/config/blog.ts`                |
| Ideas para nuevos artículos                  | `docs/ideas-para-el-blog.md`        |
| Puntos, nombres de niveles y medallas        | `src/lib/gamification.ts`           |
| Anuncios (AdSense)                           | `src/config/ads.ts`                 |
| Analítica (Google Analytics y Cloudflare)    | `src/config/analytics.ts`           |
| Colores, tipografías y tamaños               | `src/styles/global.css`             |
| Textos legales                               | `src/pages/aviso-legal.astro`, etc. |
| Página «Sobre mí»                            | `src/pages/sobre-mi.astro`          |

### Rellenar tus datos (obligatorio antes de pedir AdSense)

Abre `src/config/site.ts` y sustituye todo lo que está entre corchetes (`[TU NOMBRE Y APELLIDOS]`,
`[TU NIF]`…). Mientras quede algún hueco, las páginas legales muestran un aviso rojo.
Escribe también tu presentación en `src/pages/sobre-mi.astro`.

> Recomendación: antes de solicitar AdSense, pide a alguien con conocimientos jurídicos que revise
> los textos legales. Son una buena base, pero no sustituyen el asesoramiento profesional.

### Activar el formulario de contacto

1. Entra en <https://web3forms.com>, escribe tu correo y recibirás una _Access Key_.
2. Pégala en `src/config/site.ts`, en `web3formsAccessKey`.

### Añadir palabras del día

Copia un bloque `{ ... }` de `src/data/words-of-the-day.json`, pégalo detrás de otro (separado
por una coma) y cambia los textos. El nivel debe ser `A1`, `A2`, `B1`, `B2`, `C1` o `C2`.
Si te equivocas con el formato, los tests te avisarán.

### Añadir verbos irregulares

Archivo: `src/data/irregular-verbs.json`. Cada verbo ocupa una línea:

```json
{ "base": "begin", "past": ["began"], "participle": ["begun"], "es": "empezar", "level": "A2" },
```

- Si un verbo tiene dos formas válidas, ponlas las dos entre los corchetes:
  `"past": ["learnt", "learned"]`.
- Puedes añadir una aclaración opcional con `"note": "texto"`.
- Mantén el **orden alfabético** y no repitas verbos (los tests lo comprueban).

### Añadir false friends

Archivo: `src/data/false-friends.json`. Cada ficha tiene estos campos:

| Campo       | Qué poner                                          | Ejemplo                          |
| ----------- | -------------------------------------------------- | -------------------------------- |
| `id`        | La palabra inglesa en minúsculas y sin espacios    | `"actually"`                     |
| `en`        | La palabra en inglés                               | `"actually"`                     |
| `looksLike` | La palabra española a la que se parece (la trampa) | `"actualmente"`                  |
| `meaning`   | Lo que significa de verdad                         | `"en realidad, de hecho"`        |
| `toSay`     | Cómo se dice en inglés la palabra española         | `"currently, nowadays"`          |
| `example`   | Frase de ejemplo en inglés                         | `"Actually, I've never been..."` |
| `exampleEs` | Su traducción                                      | `"En realidad, nunca he..."`     |
| `level`     | Nivel MCER                                         | `"A2"`                           |

Después de editar cualquier JSON, ejecuta `npm test`: si falta una coma o un campo, te dirá
exactamente dónde.

### Añadir phrasal verbs

Archivo: `src/data/phrasal-verbs.json`. Ejemplo de ficha:

```json
{
  "id": "ask-out",
  "verb": "ask",
  "particle": "out",
  "meaning": "invitar a salir",
  "example": "He [asked] her [out] to dinner.",
  "exampleEs": "La invitó a cenar.",
  "level": "B1",
  "type": "separable"
}
```

- `id`: verbo y partícula unidos por guiones, sin repetir (`"look-forward-to"`).
- En `example`, **pon entre corchetes** las palabras del phrasal verb tal como aparecen en la
  frase (`[gave] it [up]`, `[looking] [forward] [to]`). Así la web las resalta y sabe qué hueco
  dejar en el ejercicio. La partícula tiene que aparecer entre corchetes.
- `type` puede ser `separable`, `inseparable` o `intransitive` (sin complemento).

### Añadir o editar un tema de gramática

Cada tema tiene **dos archivos con el mismo nombre**:

1. `src/content/grammar/nombre-del-tema.mdx`: la explicación. Arriba, entre las dos líneas
   `---`, van los datos del tema (título para Google, título visible, descripción de 70 a 160
   caracteres, niveles, bloque, orden y preguntas frecuentes). Debajo, el texto en Markdown:
   `## Título de sección`, `**negrita**`, `_cursiva_` y tablas. Para un error típico usa:

   ```mdx
   <Mistake wrong="I am living here since 2018." right="I have lived here since 2018.">
     Explicación breve del error.
   </Mistake>
   ```

2. `src/data/grammar-exercises/nombre-del-tema.json`: el ejercicio. Hay dos tipos de pregunta:
   - Hueco: `{"type": "gap", "prompt": "She ___ (live) here.", "answers": ["lives"], "explanation": "…"}`.
     Pon `___` (tres guiones bajos) donde va el hueco y todas las respuestas válidas en `answers`
     (las contracciones como `'d` o `won't` se aceptan solas).
   - Opción múltiple: `{"type": "choice", "prompt": "…___…", "options": ["a", "b", "c"], "answer": "b", "explanation": "…"}`.

El nombre del archivo es la dirección de la página: `voz-pasiva.mdx` → `/gramatica/voz-pasiva/`
(minúsculas, sin acentos, palabras separadas por guiones). Si falta un campo o la descripción es
demasiado larga, `npm run build` te dirá qué archivo y qué campo corregir.

### Añadir preguntas al test de nivel

Archivo: `src/data/level-test.json`. Cada pregunta:

```json
{
  "id": "b1-13",
  "level": "B1",
  "prompt": "If I ___ you, I'd tell her.",
  "options": ["were", "am", "be"],
  "answer": "were"
}
```

- La respuesta correcta debe estar también en `options` (la web baraja el orden).
- Hay 12 preguntas por nivel; conviene tener al menos 10 en cada uno.

### Escribir un artículo del blog

1. Crea un archivo en `src/content/blog/`. Su nombre será la dirección del artículo:
   `diferencia-entre-say-y-tell.mdx` → `/blog/diferencia-entre-say-y-tell/` (minúsculas, sin
   acentos, palabras separadas por guiones). Lo más fácil es **copiar un artículo existente** y
   cambiarlo.
2. Rellena los datos de arriba (entre las dos líneas `---`):

   | Campo         | Qué poner                                                                                         |
   | ------------- | ------------------------------------------------------------------------------------------------- |
   | `title`       | Título para Google, de menos de 60 caracteres                                                     |
   | `heading`     | (Opcional) Título visible, puede ser más largo                                                    |
   | `description` | Resumen de 70 a 160 caracteres (sale en Google y en las tarjetas)                                 |
   | `pubDate`     | Fecha de publicación, `AAAA-MM-DD`                                                                |
   | `updated`     | (Opcional) Fecha de la última revisión                                                            |
   | `category`    | Una de `src/config/blog.ts`: `gramatica`, `vocabulario`, `pronunciacion`, `examenes` o `consejos` |
   | `tags`        | De 1 a 6 etiquetas, por ejemplo `['verbos', 'errores típicos']`                                   |
   | `levels`      | (Opcional) Niveles, por ejemplo `['A2', 'B1']`                                                    |
   | `related`     | Páginas de la web para practicar, por ejemplo `['/false-friends/']`                               |
   | `faq`         | (Opcional) Preguntas frecuentes, con `q:` y `a:`                                                  |
   | `draft`       | `true` mientras sea borrador                                                                      |

3. Escribe el texto debajo en Markdown (`## Subtítulo`, `**negrita**`, `_cursiva_`, tablas,
   `[enlace](/verbos-irregulares/)`). Puedes usar `<Mistake wrong="…" right="…">` para los errores
   típicos, igual que en gramática.

El tiempo de lectura, el índice, los artículos relacionados, la imagen para redes sociales y los
datos para Google se generan solos.

### Borradores y publicación

- Con `draft: true`, el artículo **existe** (puedes verlo en su dirección y con `npm run dev`
  aparece en el blog con la etiqueta «Borrador»), pero en la web publicada no sale en ningún
  listado, no está en el sitemap y lleva `noindex` para que Google no lo indexe.
- Para publicarlo, cambia `draft: true` por `draft: false` y pon la fecha del día en `pubDate`.
- **Cuando publiques el primer artículo**, activa el blog en el menú: en
  `src/config/navigation.ts`, pon `available: true` en la sección «Blog».

Hay **50 ideas de artículos** con su búsqueda principal y prioridad en
`docs/ideas-para-el-blog.md`. Los tres primeros borradores ya están escritos.

### Imágenes para redes sociales

Cada herramienta, tema de gramática y artículo tiene su propia imagen (la que aparece al compartir
el enlace en WhatsApp, X o LinkedIn). Se dibujan solas al generar la web, con el título de la
página, en la carpeta `/og/`. Las demás páginas usan `public/og-default.png`.

### Ejercicios de Cambridge (Use of English)

Hay un archivo por examen y parte: `src/data/cambridge/b2-first-parte-1.json` …
`c1-advanced-parte-4.json`. Tienen la misma forma que los ejercicios de gramática:

- **Parte 1** (elección múltiple): preguntas `choice` con cuatro opciones.
- **Partes 2 y 3** (open cloze y word formation): preguntas `gap`. En la parte 3, la palabra de
  partida va al final entre paréntesis y en mayúsculas: `"… (CARE)"`.
- **Parte 4** (key word transformations): preguntas `gap` con dos campos más, `context` (la frase
  original) y `keyword` (la palabra clave en mayúsculas). Todas las respuestas aceptadas deben
  contener la palabra clave sin cambiarla.

La estructura de cada examen (tiempos, partes, notas) está en `src/data/cambridge-exams.json`.
Comprueba siempre los datos con la web oficial de Cambridge cuando cambie el formato.

### Pronunciación

- `src/data/phonemes.json`: los 44 sonidos, con su símbolo IPA, ejemplos y un consejo opcional
  (`tip`) para hispanohablantes.
- `src/data/minimal-pairs.json`: grupos de pares mínimos. Cada grupo tiene un `id` (minúsculas y
  guiones), su nombre, un consejo y al menos 5 pares `{"a": {"word", "ipa"}, "b": {"word", "ipa"}}`.
  Evita palabras con dos pronunciaciones (como _live_ o _read_), porque la voz del navegador
  podría leer la otra.

### Fichas imprimibles

Se generan **solas** a partir de los datos de la web: si añades verbos, false friends, phrasal
verbs, temas de gramática o ejercicios de Cambridge, las fichas los incluyen en la siguiente
publicación. La lista de fichas (y sus títulos) está en `src/utils/worksheets.ts`. Cada ficha sale
siempre igual al imprimirla, para que un profesor pueda repartirla varias veces.

### Puntos, rachas y medallas

Cada respuesta en cualquier herramienta suma puntos (10 si aciertas, 2 si fallas, por
intentarlo). Practicar días seguidos alarga la **racha**, y hay un **objetivo diario** (20
preguntas, que cada persona puede cambiar) y **12 medallas**. Todo se ve en `/mi-progreso/` y se
guarda solo en el navegador de cada visitante (nada de cuentas ni datos personales).
Como el progreso vive en el navegador, «Mi progreso» recuerda descargar una **copia de
seguridad** a quien ya ha respondido 30 preguntas (y otra vez cada 30 días). Se puede posponer
con «Recuérdamelo más tarde».

En `src/lib/gamification.ts` puedes cambiar sin miedo:

- los nombres de los niveles (`LEVEL_NAMES`: «Primera página», «Cuaderno nuevo»…);
- el nombre, la descripción y el símbolo de cada medalla (`BADGES`, campos `name`,
  `description` e `icon`). No cambies el `id`: es lo que se guarda en el navegador de la gente.

### Anuncios y analítica

Están **preparados pero apagados**: mientras los identificadores estén vacíos no se carga nada de
Google ni de Cloudflare. La guía paso a paso para activarlos (AdSense, mensaje de consentimiento,
bloques de anuncios, Google Analytics 4 y Cloudflare Web Analytics, y en qué se diferencian) está
en **`docs/anuncios-y-analitica.md`**.

### Activar una sección nueva en el menú

En `src/config/navigation.ts`, cambia `available: false` por `available: true` en la sección
correspondiente (lo haré yo al terminar cada herramienta).

## 3. Publicar en Cloudflare Pages (una sola vez)

1. Crea una cuenta gratuita en <https://dash.cloudflare.com>.
2. Ve a **Workers & Pages → Create → Pages → Connect to Git** y autoriza tu cuenta de GitHub.
3. Elige este repositorio y configura:
   - **Production branch:** `main`
   - **Framework preset:** Astro
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - En **Environment variables** añade `NODE_VERSION` = `22`.
4. Pulsa **Save and Deploy**. En uno o dos minutos tendrás la web en
   `https://<nombre-del-proyecto>.pages.dev`.

A partir de ahí, **cada commit en `main` publica la web automáticamente**. Las demás ramas generan
una «vista previa» con su propia dirección, ideal para revisar cambios antes de publicarlos.

> El proyecto se llama `ingles-claro`, pero como ese nombre ya estaba ocupado en Cloudflare la
> dirección es `https://ingles-claro-dzu.pages.dev`. Es la que está configurada en
> `src/config/site.ts`. Si algún día cambia, hay que cambiarla allí.

### Usar tu propio dominio

1. En el proyecto de Cloudflare Pages: **Custom domains → Set up a custom domain**.
2. Sigue los pasos (si compraste el dominio en Cloudflare es automático; si no, te dirá qué
   registros DNS añadir en tu proveedor).
3. Cambia `url` en `src/config/site.ts` por tu dominio (por ejemplo `https://www.inglesclaro.es`)
   y haz commit. Esto actualiza las URL canónicas, el sitemap y `robots.txt`.
4. Da de alta el dominio en [Google Search Console](https://search.google.com/search-console) y
   envía `https://tudominio/sitemap-index.xml`.

## 4. Calidad automática

Cada commit pasa automáticamente por GitHub Actions (`.github/workflows/ci.yml`), que:

- comprueba el formato del código y los tipos,
- compila la web,
- ejecuta los tests unitarios (Vitest),
- busca enlaces rotos,
- busca enlaces rotos también en los borradores del blog,
- hace una auditoría SEO de todas las páginas: títulos y descripciones (longitud y que no se
  repitan), un solo `<h1>`, orden de los encabezados, enlaces canónicos, datos estructurados y
  sitemap (`npm run check:seo`),
- abre la web en Chrome de escritorio y móvil y comprueba SEO básico, accesibilidad
  (axe-core, WCAG 2.2 AA), el menú y la palabra del día (Playwright).

Si algo falla verás una ✗ roja junto al commit en GitHub. Para ejecutarlo en tu ordenador:

```bash
npm run build && npm test && npm run check:links && npm run check:seo && npm run test:e2e
```

(La primera vez, instala el navegador de pruebas con `npx playwright install chromium`.)

## 5. Hoja de ruta

- [x] **Fase 1** · Estructura, diseño base, portada, páginas legales, tests y CI.
- [x] **Fase 2** · Verbos irregulares (192) y false friends (82).
- [x] **Fase 3** · Phrasal verbs (155), gramática (8 temas con ejercicios) y test de nivel (72 preguntas).
- [x] **Fase 4** · Blog (3 borradores y 50 ideas), imágenes para redes automáticas, RSS y SEO completo.
- [x] **Fase 5** · Puntos, niveles, rachas, objetivo diario, 12 medallas, «Mi progreso» (con copia de seguridad) y botón de compartir.
- [x] **Fase 6** · Anuncios (4 ubicaciones con espacio reservado), consentimiento (mensaje de Google + Consent Mode v2), GA4 tras el consentimiento, Cloudflare Web Analytics y `ads.txt` automático.
- [x] **Fase 7** · Cambridge (B2 First y C1 Advanced, con 64 preguntas de Use of English), pronunciación (44 sonidos y 69 pares mínimos con audio) y 19 fichas imprimibles con soluciones.
- [x] **Fase 8** · Auditoría final (`docs/auditoria-final.md`), comprobación SEO automática y lista de pasos para publicar y solicitar AdSense (`docs/lista-para-adsense.md`).

## 6. Utilidades

- `node scripts/make-static-images.mjs` regenera la imagen para redes sociales
  (`public/og-default.png`) y el icono para iPhone (`public/apple-touch-icon.png`).

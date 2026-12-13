---
name: articulo-blog
description: Escribe un borrador de artículo para el blog de Inglés Claro (src/content/blog/*.mdx) pensado para lo que la gente busca en Google, y se lo presenta a David en el chat para que lo revise. Úsala cuando pida «escríbeme un artículo», «un borrador», «el siguiente artículo del blog» o un tema concreto para el blog. No publica nada; para publicar está la skill publicar-articulo.
---

# Escribir un borrador del blog

Sigue `CLAUDE.md` (español sencillo, convenciones, SEO). Esta receta añade el procedimiento.

## 1. Elegir el tema

- Si David da un tema, úsalo. Si no, abre `docs/ideas-para-el-blog.md` y propón **un** tema de
  prioridad ★★★ que no tenga ✅; dile cuál y por qué en una frase, y sigue sin esperar.
- Comprueba que no exista ya algo parecido: `ls src/content/blog/ src/content/grammar/`. Si un
  tema de gramática ya lo cubre, el artículo debe ser complementario (una duda concreta) y
  enlazarlo, nunca repetirlo.
- Toma de la tabla la **búsqueda principal** y la página a la que **enlaza**.

## 2. Escribir el archivo

Ruta: `src/content/blog/<slug>.mdx`. Slug en español, minúsculas, sin acentos, con guiones, que
contenga la búsqueda principal (p. ej. `since-y-for-diferencia`).

Frontmatter (esquema en `src/content.config.ts`; copia la forma de un artículo existente):

- `title`: ≤ 60 caracteres **sin** el nombre de la web, con la búsqueda principal al principio.
- `heading`: el h1, puede ser más largo y atractivo.
- `description`: 70–160 caracteres (el esquema lo exige), con la búsqueda principal, única.
- `pubDate`: la fecha de hoy (se cambiará al publicar).
- `category`: un `slug` de `src/config/blog.ts`. `tags`: 1–6, en minúsculas, reutiliza las que ya
  existen (`grep -h "^tags" src/content/blog/*.mdx`) antes de inventar otras.
- `levels`: los niveles MCER reales del contenido (A1–C2).
- `related`: 1–4 rutas internas existentes con barra final (herramienta, tema de gramática, ficha
  `/fichas/gramatica-<tema>/`).
- `faq`: 3 preguntas que la gente busca de verdad, con respuestas de 1–3 frases.
- `draft: true` **siempre**.

Cuerpo:

- Primer párrafo: plantea el problema con la búsqueda principal de forma natural. Nada de
  «En este artículo vamos a ver…».
- Secciones `##` y `###` sin saltar niveles (el `h1` lo pone la plantilla; no escribas `#`).
- Ejemplos en inglés en _cursiva_, con la traducción o el matiz entre paréntesis cuando ayude.
- Errores típicos con `<Mistake wrong="…" right="…">Explicación.</Mistake>` (no hace falta
  importarlo). Dentro, el HTML va con `<em>`; deja **siempre un espacio** entre `</em>` y la palabra
  siguiente (ya hubo una errata «describey»). Si la línea se corta, Prettier puede poner `{' '}`:
  es correcto.
- Cursiva que empieza o termina en negrita: escríbela con guion bajo, `_**Have** you been?_`,
  nunca con asterisco (`***Have**…*`): Prettier la convierte en `\*` y en la web salen asteriscos
  sueltos. Lo mismo con un apóstrofo pegado a la negrita: `I'**d accept**`, no `I**'d accept**`.
- Al menos una tabla o lista resumen, y enlaces internos en el texto a las páginas de `related`.
- Cierre práctico: qué hacer ahora (y un enlace a una herramienta).
- Extensión orientativa: 900–1500 palabras. Mejor completo que largo.
- Contenido 100 % original. Nada copiado de otras webs ni de libros.
- Comprueba toda cifra que cites con los datos reales (p. ej. número de verbos o false friends en
  `src/data/*.json`).

## 3. Comprobar

```bash
npm run format && npm run build && npm run check:links && npm run check:seo
```

No hace falta el resto de tests: el borrador no se publica. Si algo falla, arréglalo antes de
enseñarlo.

## 4. Actualizar la lista de ideas

En `docs/ideas-para-el-blog.md`, añade ✅ al título del tema y su número a la frase «Ya escritos
como borradores».

## 5. Presentarlo a David

David lee en un iPad: pásale el artículo **en el chat, en Markdown limpio**, no la ruta del
archivo:

- Título visible y niveles arriba.
- Los `<Mistake>` como «❌ _frase_ → ✅ _frase_» y la explicación debajo.
- Sin frontmatter; las FAQ al final como lista.
- Después, **2–4 puntos concretos** en los que su criterio de filólogo importa (variantes
  británica/americana, collocations alternativas, registro, nivel). Formúlalos como preguntas.
- Termina diciéndole que puede cambiar lo que quiera o decir «publícalo».

No hagas commit salvo que David lo pida; el commit va con la publicación (skill
`publicar-articulo`).

---
name: tema-gramatica
description: Añade a Inglés Claro un tema de gramática completo (explicación en MDX + ejercicio interactivo en JSON) con la misma calidad y estructura que los existentes; la ficha imprimible, la imagen para redes, el índice y «Mi progreso» se generan solos. Úsala cuando David pida un tema de gramática nuevo («añade in/on/at», «haz el tema de los comparativos»).
---

# Añadir un tema de gramática

Sigue `CLAUDE.md`. Lee antes **dos temas existentes completos** (por ejemplo
`src/content/grammar/voz-pasiva.mdx` y `present-perfect.mdx` con sus JSON) e imita su estructura,
tono y extensión.

## 1. Planificar

- Comprueba que no exista ya (`ls src/content/grammar/`) y que no lo cubra a fondo un artículo del
  blog; si lo hay, enlázalos entre sí.
- Slug: español o término inglés habitual, minúsculas, sin acentos (`preposiciones-in-on-at`,
  `comparativos-y-superlativos`). Es la URL `/gramatica/<slug>/`: elígelo bien, cambiarlo después
  rompe enlaces.
- Grupo (`group`): `Tiempos verbales`, `Estructuras` o `Verbos modales` (enum en
  `src/content.config.ts`). Si no encaja en ninguno (p. ej. preposiciones, artículos), propón a
  David un grupo nuevo antes de crearlo: hay que añadirlo al enum.
- `order`: mira los valores actuales (`grep -n "^order" src/content/grammar/*.mdx`) y elige uno
  que lo coloque en su sitio dentro del grupo.

## 2. Explicación: `src/content/grammar/<slug>.mdx`

Frontmatter: `title` (≤ 60 caracteres, sin el nombre de la web, con la búsqueda principal),
`heading`, `description` (70–160), `summary` (una frase con un ejemplo en inglés),
`levels`, `group`, `order`, `updated` (hoy), `faq` (3 preguntas reales). No pongas `draft`
salvo que David quiera revisarlo antes en la web.

Cuerpo, en este orden aproximado:

1. Introducción breve: para qué sirve, en una o dos frases.
2. **Cómo se forma**: tabla con afirmativa, negativa e interrogativa (o con los casos).
3. **Cuándo se usa**: lista numerada con ejemplo en _cursiva_ para cada uso.
4. **Comparación con el español**: dónde se parece y dónde nos traiciona.
5. **Errores típicos** con `<Mistake wrong="…" right="…">…</Mistake>` (al menos 3; deja un
   espacio después de `</em>`).
6. Enlaces internos naturales (verbos irregulares, otro tema, test de nivel).

Sin `#` (el h1 lo pone la plantilla) y sin saltar niveles de encabezado.

## 3. Ejercicio: `src/data/grammar-exercises/<slug>.json` (mismo nombre)

```json
{
  "title": "Ejercicio: <tema>",
  "instructions": "…",
  "items": [
    { "type": "gap", "prompt": "… ___ (verbo) …", "answers": ["…"], "explanation": "…" },
    {
      "type": "choice",
      "prompt": "… ___ …",
      "options": ["…", "…", "…"],
      "answer": "…",
      "explanation": "…"
    }
  ]
}
```

- 8–12 ítems, mezcla de `gap` y `choice`, de fácil a difícil. Cada `prompt` lleva **exactamente
  un** `___` (lo exige un test).
- `answers` con todas las formas correctas (contracciones incluidas).
- Distractores basados en errores reales de hispanohablantes.
- `explanation` breve que remita a la regla de la página.

## 4. Lo que se genera solo (no lo toques salvo que falle)

Índice `/gramatica/`, ficha `/fichas/gramatica-<slug>/` (`src/utils/worksheets.ts`), imagen OG
(`src/utils/content.ts`), sitemap, tarjeta de «Mi progreso» y su total, y evento `ic:answer` con
`gramatica:<slug>`. Si el título de la ficha queda raro (los de más de 40 caracteres usan
«Ficha: …»), revísalo en el build.

## 5. Tests y comprobaciones

- Si es un tema importante, añade su ruta a `PAGES` en `tests/e2e/pages.spec.ts` (axe-core).
- Pasa todas las comprobaciones (ver los problemas conocidos en la skill `publicar-articulo`):

  ```bash
  npm run format && npm run build && npm test && npm run check:links && npm run check:seo
  npm run test:e2e -- --trace off
  ```

- Si en `docs/ideas-para-el-blog.md` había un artículo sobre el mismo tema, cámbiale el campo
  «Enlaza a» por la nueva página.

## 6. Revisión y entrega

- Antes de pedir la publicación, aplica la skill `revision-filologica` al tema nuevo y pásale a
  David el texto en el chat (Markdown limpio, errores como «❌ → ✅») con las dudas para su
  criterio.
- Con su visto bueno: commit en español («Añade el tema de gramática «…»»), push y PR, como en
  `publicar-articulo`. Explícale qué aparece en la web y dónde verlo.

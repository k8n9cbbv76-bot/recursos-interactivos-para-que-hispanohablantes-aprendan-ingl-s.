# Auditoría final (fase 8)

Revisión de la web completa antes de publicarla. Fecha: 4 de diciembre de 2026.

**Resumen:** la web está lista a nivel técnico. Lo que queda es tarea tuya: tus datos, el dominio
y más contenido. Está todo, en orden, en `docs/lista-para-adsense.md`.

## Qué se ha revisado y cómo ha salido

| Qué                                         | Resultado                                                                                                |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Páginas generadas                           | 51 (45 en el sitemap; las demás llevan «noindex» a propósito: 404, borradores, «gracias», «Mi progreso») |
| Títulos y descripciones                     | Todos únicos. **Corregidos 10 títulos** demasiado largos (Google los cortaba): ahora ≤ 60 caracteres     |
| Encabezados                                 | Un solo `<h1>` por página y sin saltos de nivel                                                          |
| Enlaces canónicos y sitemap                 | Correctos en todas las páginas                                                                           |
| Datos estructurados (JSON-LD)               | 109 bloques válidos: WebSite, Organization, LearningResource, FAQPage y BreadcrumbList                   |
| Enlaces rotos                               | Ninguno (también en los borradores del blog)                                                             |
| Errores de JavaScript o archivos que faltan | Ninguno en las 50 páginas visitadas                                                                      |
| Accesibilidad (axe-core, WCAG 2.2 AA)       | Sin errores en 30 páginas, en móvil y escritorio, y en modo oscuro                                       |
| Tests automáticos                           | 161 unitarios y 296 de extremo a extremo, todos correctos                                                |
| Peso de las páginas                         | La más pesada (phrasal verbs, con 155 fichas) ocupa unos 25 KB comprimida                                |
| Seguridad                                   | Cabeceras de seguridad activas (`public/_headers`); sin cookies ni rastreadores hasta configurarlos      |
| Anuncios sin configurar                     | No se carga nada de Google ni de Cloudflare (lo comprueba un test)                                       |

## Lighthouse (Google)

Puntuaciones sobre 100: rendimiento / accesibilidad / buenas prácticas / SEO.

| Página                          | Móvil                 | Escritorio            |
| ------------------------------- | --------------------- | --------------------- |
| `/`                             | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/verbos-irregulares/`          | 99 / 100 / 100 / 100  | 100 / 100 / 100 / 100 |
| `/verbos-irregulares/lista/`    | 99 / 100 / 100 / 100  | 100 / 100 / 100 / 100 |
| `/false-friends/`               | 98 / 100 / 100 / 100  | 100 / 100 / 100 / 100 |
| `/phrasal-verbs/`               | 98 / 100 / 100 / 100  | 100 / 100 / 100 / 100 |
| `/gramatica/`                   | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/gramatica/present-perfect/`   | 99 / 100 / 100 / 100  | 100 / 100 / 100 / 100 |
| `/test-de-nivel/`               | 99 / 100 / 100 / 100  | 100 / 100 / 100 / 100 |
| `/cambridge/`                   | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/cambridge/c1-advanced/`       | 99 / 100 / 100 / 100  | 100 / 100 / 100 / 100 |
| `/pronunciacion/`               | 99 / 100 / 100 / 100  | 100 / 100 / 100 / 100 |
| `/fichas/gramatica-voz-pasiva/` | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| `/blog/`                        | 100 / 100 / 100 / 66  | 100 / 100 / 100 / 66  |
| `/politica-de-cookies/`         | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |

**Notas:**

- El **CLS** («saltos» de la página mientras carga) es 0 o casi 0 en todas: ni los anuncios ni las
  fuentes mueven el contenido.
- El índice del blog da **66 en SEO a propósito**: llevan «noindex» mientras todos
  los artículos sean borradores. Al publicar el primero, el blog pasa a ser indexable.
- Las pruebas se hicieron en local. En Cloudflare el rendimiento suele ser igual o mejor, pero
  cuando AdSense esté activo bajará algo (los anuncios pesan). Es normal en todas las webs.

## Cambios hechos en esta fase

1. **Títulos más cortos** en 10 páginas (portada, herramientas y cuatro temas de gramática).
2. **Nueva comprobación automática** (`npm run check:seo`) que revisa en cada commit títulos,
   descripciones, encabezados, canónicos, datos estructurados y sitemap de **todas** las páginas.
   Así, si un día añades un artículo con un título demasiado largo, te avisará.
3. **Lista de pasos para AdSense** (`docs/lista-para-adsense.md`).

## Recomendaciones para más adelante

- **Contenido:** es lo que más pesa para AdSense y para Google. Publica los borradores y ve
  escribiendo artículos de `docs/ideas-para-el-blog.md`.
- **Search Console:** cuando la web esté publicada, revisa cada mes las búsquedas que te traen
  visitas. Te dirán qué artículos escribir.
- **Revisión filológica:** repasa los ejemplos y explicaciones con ojo de experta. Un error en una
  web educativa resta confianza.
- **Cambridge:** comprueba una vez al año el formato oficial de los exámenes, por si cambia.

# Lista de pasos para publicar la web y solicitar AdSense

Esta lista va **en orden**: cada paso prepara el siguiente. Marca cada casilla cuando la termines.
Donde pone «pídemelo», basta con que me lo digas en el chat y lo hago yo.

> **Tranquilo:** nada de esto es urgente ni se puede romper. Mientras no rellenes los datos, la web
> funciona igual, sin anuncios ni cookies.

## Palabras que vas a ver

| Palabra               | Qué significa                                                                                                  |
| --------------------- | -------------------------------------------------------------------------------------------------------------- |
| **Repositorio**       | La carpeta de GitHub donde está guardado todo el código de la web.                                             |
| **Rama**              | Una copia del código para trabajar sin tocar la versión principal. La principal se llama `main`.               |
| **Commit**            | Guardar un cambio con una nota que explica qué se ha hecho.                                                    |
| **Pull request (PR)** | Una petición para unir una rama con `main`. Tú la revisas y pulsas un botón para aceptarla.                    |
| **Cloudflare Pages**  | El servicio gratuito que pone la web en internet (el «alojamiento»).                                           |
| **Dominio**           | La dirección de la web, por ejemplo `inglesclaro.es`. Se alquila por años (unos 10–15 € al año).               |
| **Search Console**    | Herramienta gratuita de Google para avisarle de que tu web existe y ver qué busca la gente para llegar a ella. |
| **ID de editor**      | El código de tu cuenta de AdSense (`pub-…`). Sirve para que los anuncios te paguen a ti.                       |

---

## Paso 1 · Unir el trabajo a la versión principal

Todo lo que hemos hecho está en la rama `claude/english-learning-adsense-site-4p4rci`. Cloudflare
publica la rama `main`, así que hay que unirlas.

- [x] Pídeme que **cree el pull request**. Te daré un enlace.
- [x] En ese enlace, pulsa **Merge pull request** y después **Confirm merge**.

## Paso 2 · Rellenar tus datos (unos 15 minutos)

Abre `src/config/site.ts` (o dímelos y lo hago yo). Cambia todo lo que está entre corchetes:

- [x] `name`: tu nombre y apellidos.
- [x] `nif`: tu NIF. La ley española (LSSI) obliga a ponerlo si la web gana dinero.
- [x] `address`: tu dirección o, al menos, localidad y provincia.
- [x] `email`: un correo de contacto. Te recomiendo crear uno solo para la web.
- [x] `shortBio`: revisa tu presentación. Escríbela con tu voz.
- [x] Revisa y personaliza la página **«Sobre mí»** (`src/pages/sobre-mi.astro`). AdSense valora
      saber quién está detrás de una web educativa.
- [x] **Formulario de contacto:** entra en <https://web3forms.com>, escribe tu correo y pega la
      clave que te envían en `web3formsAccessKey`.

Cuando los datos estén puestos, el recuadro amarillo «Pendiente» desaparece solo de las páginas
legales.

## Paso 3 · Publicar la web en Cloudflare Pages (unos 10 minutos)

- [x] Sigue el **apartado 3 del README** («Publicar en Cloudflare Pages»). Al terminar, la web estará
      en `https://ingles-claro-dzu.pages.dev`.
- [x] Entra en esa dirección desde el móvil y el ordenador y navega un poco.

## Paso 4 · Comprar y conectar tu dominio

AdSense **no acepta** direcciones `.pages.dev`: necesitas un dominio propio.

- [x] Elige el nombre y cómpralo: **`aprendeinglesclaro.com`**, comprado en Cloudflare (renovación
      automática activada).
- [x] Conéctalo a la web: proyecto `ingles-claro` → **Custom domains** →
      `aprendeinglesclaro.com` y `www.aprendeinglesclaro.com`.
- [x] Cambia la **dirección de la web** en `src/config/site.ts` (campo `url`). Con ella se generan
      el sitemap, los enlaces canónicos y `ads.txt`.
- [x] En Web3Forms, cambia la dirección del formulario por `https://aprendeinglesclaro.com`.

## Paso 5 · Darte de alta en Google Search Console

- [x] Entra en <https://search.google.com/search-console>, pulsa **Añadir propiedad** y elige
      **Dominio**. Escribe tu dominio.
- [x] Google te pedirá verificarlo con un registro «TXT». Si el dominio está en Cloudflare, hay un
      botón que lo hace solo. Si no, pídemelo y te digo qué copiar y dónde.
- [x] En el menú **Sitemaps**, escribe la dirección completa
      `https://aprendeinglesclaro.com/sitemap-index.xml` y pulsa **Enviar**.
- [ ] Vuelve en unos días: en **Páginas** verás cuántas ha indexado Google.

## Paso 6 · Publicar contenido (lo más importante)

AdSense rechaza las webs con poco contenido propio. Las herramientas ya son mucho contenido útil,
pero conviene tener un blog vivo.

- [x] Revisa los **3 artículos en borrador** (publicados ya: verbos irregulares, 4 dic. 2026; make o do, 7 dic. 2026; 15 errores típicos, 10 dic. 2026; since y for, 13 dic. 2026; past simple o present perfect, 16 dic. 2026; used to, 21 dic. 2026; comparativos y superlativos, 24 dic. 2026; gerundio o infinitivo, 27 dic. 2026; must o have to, 31 dic. 2026) (`src/content/blog/`). Corrige lo que quieras y, cuando
      te gusten, pídeme que los publique. Basta con cambiar `draft: true` por `draft: false`.
- [x] Pídeme que **active el blog en el menú** cuando haya al menos un artículo publicado.
- [ ] Escribe (o pídeme borradores de) más artículos de `docs/ideas-para-el-blog.md`. Empieza por
      los de ★★★. Objetivo orientativo antes de solicitar AdSense: **15–20 artículos**.
- [ ] Revisa como filólogo los datos de las páginas: ejemplos, explicaciones y, sobre todo, el
      formato de los exámenes de Cambridge. Compáralo con la web oficial, porque cambia de vez en
      cuando.

> **Consejo:** publica poco a poco (por ejemplo, dos artículos por semana) en lugar de todos de golpe.
> A Google le gusta ver una web que se actualiza.

## Paso 7 · Esperar un poco

- [ ] Deja pasar **unas semanas** desde que Google empieza a indexar la web (paso 5). No hay un
      mínimo oficial de tiempo ni de visitas, pero las webs con algo de antigüedad y con páginas
      indexadas se aprueban con más facilidad.
- [ ] Mientras tanto, activa **Cloudflare Web Analytics** (guía de anuncios, paso A) para ver si
      llegan visitas.

## Paso 8 · Solicitar AdSense

Todo el detalle está en `docs/anuncios-y-analitica.md`. En resumen:

- [ ] Crea la cuenta en <https://adsense.google.com> con tu dominio (paso B de la guía).
- [ ] Dame el **ID de editor** (`pub-…`) o pégalo en `src/config/ads.ts`. Con eso se crea solo el
      archivo `ads.txt` que pide Google.
- [ ] Comprueba que `https://tudominio/ads.txt` muestra una línea con tu `pub-…`.
- [ ] Prepara el **mensaje de consentimiento de cookies** en AdSense, con el botón «No consentir»
      (paso C).
- [ ] Rellena tus datos de pago y fiscales en AdSense. Te pedirá verificar tu dirección con una carta
      con un PIN cuando ganes los primeros 10 €.
- [ ] Pulsa **Solicitar revisión**. Tarda entre unos días y unas semanas.

### Si te rechazan

Es muy normal la primera vez. Google dice el motivo; los más habituales son:

| Motivo de AdSense                         | Qué hacer                                                                             |
| ----------------------------------------- | ------------------------------------------------------------------------------------- |
| «Contenido de poco valor»                 | Publica más artículos completos y propios (paso 6) y vuelve a pedirlo en 2–4 semanas. |
| «Sitio no disponible» o «en construcción» | Comprueba que el dominio funciona y que no queda ningún aviso «Pendiente».            |
| «Infracciones de las políticas»           | Pásame el mensaje exacto y lo revisamos juntos.                                       |

## Paso 9 · Cuando te aprueben

- [ ] Crea los bloques de anuncios y dame sus números (guía de anuncios, paso D).
- [ ] Si quieres estadísticas más completas, añade **Google Analytics 4** (paso E).
- [ ] **Nunca** hagas clic en tus propios anuncios ni pidas a nadie que lo haga: AdSense cierra
      cuentas por eso.
- [ ] Deja desactivados los «anuncios automáticos» (la guía explica por qué).

---

## Normas de AdSense que la web ya cumple

- **Contenido original y útil**: herramientas propias, explicaciones y ejercicios escritos para la web.
- **Navegación clara**: menú, migas de pan, pie con todas las secciones y página 404.
- **Páginas obligatorias**: Aviso legal, Política de privacidad, Política de cookies, Contacto y
  Sobre mí (falta solo rellenar tus datos).
- **Consentimiento**: no se carga nada de Google hasta configurarlo, y luego se pide permiso antes
  de usar cookies (TCF v2.2 y Consent Mode v2).
- **Anuncios bien colocados**: lejos de los botones de los ejercicios, sin tapar contenido y con
  el espacio reservado para que la página no «salte».
- **Velocidad y accesibilidad**: puntuaciones de 98–100 en Lighthouse (ver
  `docs/auditoria-final.md`).

Y estas cosas debes evitarlas siempre: copiar textos de otras webs, publicar contenido para adultos
o violento, pedir clics en los anuncios y poner anuncios en páginas sin contenido.

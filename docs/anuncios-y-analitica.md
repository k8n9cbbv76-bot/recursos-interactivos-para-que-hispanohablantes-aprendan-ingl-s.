# Anuncios y analítica: guía paso a paso

Todo está **preparado pero apagado**. Mientras no rellenes los identificadores, la web no carga
nada de Google ni de Cloudflare, no instala cookies y no muestra huecos de anuncios. Cuando estés
lista, solo tienes que copiar unos códigos en dos archivos:

| Archivo                   | Qué se pega                                                            |
| ------------------------- | ---------------------------------------------------------------------- |
| `src/config/ads.ts`       | El ID de editor de AdSense y los bloques de anuncios                   |
| `src/config/analytics.ts` | El ID de Google Analytics 4 (y, si hace falta, el token de Cloudflare) |

> Para ver dónde irán los anuncios, ejecuta `npm run dev`: aparecen recuadros grises con el texto
> «Aquí irá un anuncio». En la web publicada esos recuadros no salen nunca.

---

## Orden recomendado

1. **Publica la web con tu propio dominio** (README, apartado 3). AdSense **no acepta**
   direcciones `.pages.dev`: necesitas un dominio tuyo, por ejemplo `inglesclaro.es`.
2. **Rellena tus datos legales** en `src/config/site.ts` y tu presentación en «Sobre mí».
3. **Publica contenido**: los artículos en borrador y algunos más. AdSense rechaza las webs con
   poco texto propio. Como referencia, unos 20–30 artículos o páginas útiles.
4. **Activa Cloudflare Web Analytics** (paso A). Es inmediato y no necesita consentimiento.
5. **Solicita AdSense** (paso B) y, mientras lo revisan, **prepara el mensaje de consentimiento**
   (paso C).
6. Cuando te aprueben, **crea los bloques de anuncios** (paso D).
7. Si quieres estadísticas más completas, **añade Google Analytics 4** (paso E).

---

## A. Cloudflare Web Analytics (sin cookies)

1. Entra en <https://dash.cloudflare.com> → **Workers & Pages** → tu proyecto.
2. Pestaña **Metrics** → **Web Analytics** → **Enable**.

Listo: Cloudflare añade su código automáticamente. **No hace falta tocar ningún archivo** (deja
`cloudflareToken` vacío). Solo si en algún momento usas un dominio que no gestiona Cloudflare,
te dará un «token»: pégalo en `cloudflareToken`.

## B. Solicitar Google AdSense

1. Ve a <https://adsense.google.com> y crea tu cuenta con tu dominio.
2. AdSense te mostrará tu **ID de editor**, que tiene esta forma: `pub-1234567890123456`.
3. Pégalo en `src/config/ads.ts`:

   ```ts
   publisherId: 'pub-1234567890123456',
   ```

4. Haz commit (o pídemelo). Con eso, la web ya tiene automáticamente:
   - el código de AdSense en todas las páginas;
   - el archivo `/ads.txt` correcto (compruébalo en `https://tudominio/ads.txt`).
5. En AdSense, pulsa **Solicitar revisión**. Suele tardar entre unos días y dos o tres semanas.

## C. Mensaje de consentimiento de cookies (obligatorio en Europa)

La web usa el mensaje de consentimiento **de Google**, que es gratuito y está certificado (TCF v2.2
del IAB). Se configura en AdSense, no en el código:

1. AdSense → **Privacidad y mensajes** → **Mensajes de consentimiento de las normativas europeas**
   → **Crear**.
2. Elige tu web e idioma **español**.
3. En los botones, activa **«No consentir»** además de «Consentir» y «Gestionar opciones».
   La Agencia Española de Protección de Datos exige que rechazar sea tan fácil como aceptar.
4. Añade el enlace a tu Política de privacidad (`https://tudominio/politica-de-privacidad/`).
5. Ajusta los colores si quieres (azul tinta `#1E2A4A` y amarillo `#F6DE7A` combinan con la web)
   y pulsa **Publicar**.

Desde ese momento:

- Las personas de Europa verán el mensaje al entrar por primera vez.
- Si rechazan, verán anuncios **no personalizados** y **no** se cargará Google Analytics.
- En la Política de cookies hay un botón **«Cambiar mis preferencias de cookies»** que vuelve a
  abrir el mensaje.

## D. Crear los bloques de anuncios

La web tiene cuatro ubicaciones pensadas para molestar poco y no provocar clics por error:

| Ubicación      | Dónde aparece                                                                         |
| -------------- | ------------------------------------------------------------------------------------- |
| `herramientas` | En cada herramienta, después del texto explicativo, antes de las preguntas frecuentes |
| `gramatica`    | En cada tema de gramática, después del ejercicio y las preguntas frecuentes           |
| `blog`         | Al final de cada artículo (y donde escribas `<Anuncio />` dentro del texto)           |
| `portada`      | En la portada, después de la lista de herramientas                                    |

Para cada una:

1. AdSense → **Anuncios** → **Por bloque de anuncios** → **Anuncios de display**.
2. Ponle un nombre (por ejemplo, «Herramientas»), deja el tamaño **Adaptable** y pulsa **Crear**.
3. En el código que te enseña, busca `data-ad-slot="1234567890"` y copia **solo el número**.
4. Pégalo en su ubicación de `src/config/ads.ts`:

   ```ts
   slots: {
     herramientas: '1234567890',
     gramatica: '2345678901',
     blog: '3456789012',
     portada: '',            // vacío = sin anuncio en la portada
   },
   ```

Puedes dejar cualquier ubicación vacía para no mostrar anuncios en ella.

**Anuncios en mitad de un artículo:** escribe `<Anuncio />` en una línea aparte entre dos
párrafos del `.mdx`. Como mucho uno o dos por artículo, y nunca al principio.

> **Sobre los «anuncios automáticos» de AdSense:** te recomiendo dejarlos **desactivados**. Colocan
> anuncios donde quieren, a veces junto a los botones de los ejercicios o tapando contenido
> (anuncios fijos abajo, pantallas completas). Eso empeora la experiencia, la puntuación de Google
> y puede provocar clics accidentales, que AdSense penaliza.

## E. Google Analytics 4

1. Entra en <https://analytics.google.com> → **Administrar** → **Crear** → **Propiedad**.
2. Zona horaria **España**, moneda **euro**. Después, **Web**: escribe tu dominio.
3. Te dará un **ID de medición** que empieza por `G-`. Pégalo en `src/config/analytics.ts`:

   ```ts
   ga4MeasurementId: 'G-ABC123XYZ9',
   ```

**Importante:** GA4 usa cookies, así que solo se carga cuando la persona **acepta** en el mensaje
de consentimiento de Google (paso C). Por eso GA4 **necesita que el ID de editor de AdSense esté
puesto**. Sin él, aunque pongas el ID de GA4, no se cargará.

---

## Google Analytics 4 o Cloudflare: ¿qué diferencia hay?

|                         | Cloudflare Web Analytics                                                  | Google Analytics 4                                                                                                                 |
| ----------------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Cookies                 | No                                                                        | Sí                                                                                                                                 |
| Necesita consentimiento | No                                                                        | Sí: solo mide a quien acepta                                                                                                       |
| ¿A quién cuenta?        | A todas las visitas                                                       | Solo a quienes aceptan (a menudo, la mitad o menos)                                                                                |
| Qué te dice             | Visitas, páginas más vistas, países, de dónde vienen, velocidad de la web | Todo lo anterior, más el tiempo en la página, el recorrido por la web, las conversiones y la relación con AdSense y Search Console |
| Dificultad              | Muy fácil: un panel con lo básico                                         | Más completo, pero cuesta aprender a usarlo                                                                                        |
| Coste                   | Gratis                                                                    | Gratis                                                                                                                             |

**En resumen:** mira **Cloudflare** para saber cuánta gente te visita de verdad (cuenta a todo el
mundo). Usa **GA4** para entender _cómo_ usan la web quienes aceptan las cookies. Por eso las cifras
de GA4 siempre serán más bajas: es normal.

Para saber qué buscan en Google las personas que llegan a tu web, la herramienta es otra:
**Google Search Console** (README, apartado 3), que no necesita código ni cookies.

---

## Preguntas frecuentes

**He pegado el ID y no veo anuncios.** Es normal hasta que AdSense apruebe la web. Tras la
aprobación, los anuncios pueden tardar unas horas en aparecer. Algunos huecos se quedan vacíos
cuando Google no tiene anuncios para mostrar; el espacio está reservado para que la página no se
mueva.

**¿Por qué el hueco del anuncio ocupa espacio aunque esté vacío?** Para que el texto no «salte»
cuando el anuncio carga. Google mide estos saltos (se llaman CLS) y los penaliza en los
resultados de búsqueda.

**¿Puedo hacer clic en mis propios anuncios para probar?** **No.** AdSense puede cerrar tu cuenta.
Para comprobar que funcionan, mira que aparezcan, sin pulsarlos.

**¿Dónde hay que cambiar la Política de cookies?** Ya menciona AdSense, Google Analytics y
Cloudflare. Si añades otro servicio que use cookies, hay que añadirlo a la tabla.

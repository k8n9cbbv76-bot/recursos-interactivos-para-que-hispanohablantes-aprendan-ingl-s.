/**
 * PUBLICIDAD (Google AdSense)
 * ------------------------------------------------------------------
 * Mientras `publisherId` esté vacío NO se carga nada de publicidad:
 * ni scripts de Google, ni cookies, ni huecos para anuncios.
 *
 * Pasos (explicados con detalle en docs/anuncios-y-analitica.md):
 * 1. Copia tu ID de editor de AdSense («pub-1234567890123456») en `publisherId`.
 * 2. En AdSense, crea un bloque de anuncios «Display» adaptable por cada
 *    ubicación y pega su número («data-ad-slot») en `slots`.
 *    Una ubicación con el número vacío no muestra anuncio.
 */
export const ADS = {
  /** Tu ID de editor: «pub-…» o «ca-pub-…» (las dos formas valen). */
  publisherId: '',

  /** Número de bloque de anuncios para cada ubicación. */
  slots: {
    /** Herramientas (verbos, false friends…): después del texto explicativo. */
    herramientas: '',
    /** Temas de gramática: después del ejercicio y las preguntas frecuentes. */
    gramatica: '',
    /** Artículos del blog: al final del texto (y donde pongas <Anuncio /> en el artículo). */
    blog: '',
    /** Portada: entre las herramientas y el resto de secciones. */
    portada: '',
  },

  /**
   * true = en `npm run dev` se ven recuadros grises donde irán los anuncios,
   * para que revises las ubicaciones. En la web publicada nunca aparecen.
   */
  previewInDev: true,
} as const;

export type AdPlacement = keyof typeof ADS.slots;

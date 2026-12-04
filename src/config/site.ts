/**
 * CONFIGURACIÓN GENERAL DE LA WEB
 * ------------------------------------------------------------------
 * Este es el archivo que tienes que editar para cambiar el nombre,
 * el dominio o tus datos personales. Todo lo que aparece entre
 * corchetes [ASÍ] es un hueco pendiente de rellenar.
 */

export const SITE = {
  name: 'Inglés Claro',
  tagline: 'El inglés, explicado en español y sin rodeos',
  description:
    'Ejercicios interactivos, gramática y trucos para hispanohablantes que aprenden inglés: verbos irregulares, false friends, phrasal verbs, test de nivel y preparación de Cambridge.',
  /** Dirección pública de la web, sin barra final. Cámbiala cuando tengas tu dominio. */
  url: 'https://ingles-claro-dzu.pages.dev',
  locale: 'es_ES',
  lang: 'es',
  /** Imagen por defecto al compartir en redes (1200 × 630 px), dentro de /public. */
  defaultOgImage: '/og-default.png',
  /** Usuario de X/Twitter sin @ (opcional). */
  twitterHandle: '',
} as const;

/**
 * DATOS DEL TITULAR (obligatorios por la LSSI, art. 10).
 * Aparecen en el Aviso legal y en la Política de privacidad.
 */
export const OWNER = {
  name: 'David Barberá Álvarez',
  nif: '54598536D',
  address: 'Mislata (Valencia)',
  email: 'inglesclaro.contacto@gmail.com',
  /** Texto breve que se muestra en «Sobre mí». */
  shortBio:
    'Estudiante de Filología Inglesa. Creo recursos claros y prácticos para que los hispanohablantes aprendan inglés sin perderse en tecnicismos.',
} as const;

/**
 * FORMULARIO DE CONTACTO (Web3Forms, gratuito).
 * 1. Entra en https://web3forms.com, escribe tu correo y recibirás una «Access Key».
 * 2. Pégala aquí entre las comillas.
 * Mientras esté vacía, el formulario mostrará un aviso en lugar de enviarse.
 */
export const CONTACT_FORM = {
  web3formsAccessKey: '57a8cb15-4153-4708-8322-48b32bd05f69',
} as const;

/** Fecha de la última revisión de los textos legales (AAAA-MM-DD). */
export const LEGAL_LAST_UPDATED = '2026-12-03';

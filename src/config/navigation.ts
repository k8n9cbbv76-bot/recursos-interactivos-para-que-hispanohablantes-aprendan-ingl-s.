/**
 * Secciones de la web. Cuando una herramienta esté terminada,
 * cambia `available` a `true` y aparecerá enlazada en el menú y en la portada.
 */
export interface Section {
  title: string;
  href: string;
  description: string;
  /** Emoji o símbolo corto que decora la tarjeta (decorativo, se oculta a lectores de pantalla). */
  icon: string;
  available: boolean;
  /** Si es true, aparece en el menú principal de la cabecera. */
  inMainNav: boolean;
}

export const SECTIONS: Section[] = [
  {
    title: 'Verbos irregulares',
    href: '/verbos-irregulares/',
    description: 'Más de 150 verbos con modo estudio, test, contrarreloj y repaso de fallos.',
    icon: '✎',
    available: true,
    inMainNav: true,
  },
  {
    title: 'False friends',
    href: '/false-friends/',
    description: '«Actually» no es «actualmente». Fichas y quiz para no volver a caer.',
    icon: '⚠',
    available: true,
    inMainNav: true,
  },
  {
    title: 'Phrasal verbs',
    href: '/phrasal-verbs/',
    description: 'Buscador por verbo, partícula y nivel, con ejemplos y ejercicios.',
    icon: '↗',
    available: true,
    inMainNav: true,
  },
  {
    title: 'Gramática',
    href: '/gramatica/',
    description: 'Tiempos verbales, condicionales, pasiva… y los errores típicos en español.',
    icon: '¶',
    available: true,
    inMainNav: true,
  },
  {
    title: 'Test de nivel',
    href: '/test-de-nivel/',
    description: '40 preguntas adaptativas para orientarte entre A1 y C2.',
    icon: '◎',
    available: true,
    inMainNav: true,
  },
  {
    title: 'Exámenes Cambridge',
    href: '/cambridge/',
    description: 'B2 First y C1 Advanced: cada parte explicada y práctica de Use of English.',
    icon: '★',
    available: false,
    inMainNav: false,
  },
  {
    title: 'Pronunciación',
    href: '/pronunciacion/',
    description: 'Los sonidos que más cuestan, con IPA, pares mínimos y audio.',
    icon: '♪',
    available: false,
    inMainNav: false,
  },
  {
    title: 'Fichas para profesores',
    href: '/fichas/',
    description: 'Fichas imprimibles con las soluciones en hoja aparte.',
    icon: '▤',
    available: false,
    inMainNav: false,
  },
  {
    title: 'Blog',
    href: '/blog/',
    description: 'Artículos y trucos para mejorar tu inglés cada semana.',
    icon: '✦',
    available: false,
    inMainNav: true,
  },
];

export const LEGAL_LINKS = [
  { title: 'Mi progreso', href: '/mi-progreso/' },
  { title: 'Sobre mí', href: '/sobre-mi/' },
  { title: 'Contacto', href: '/contacto/' },
  { title: 'Aviso legal', href: '/aviso-legal/' },
  { title: 'Política de privacidad', href: '/politica-de-privacidad/' },
  { title: 'Política de cookies', href: '/politica-de-cookies/' },
];

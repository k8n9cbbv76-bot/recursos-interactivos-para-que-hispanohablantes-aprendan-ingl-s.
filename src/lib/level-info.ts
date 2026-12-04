import type { CefrLevel } from './level-test';

export interface LevelInfo {
  name: string;
  description: string;
  recommendations: { text: string; href?: string }[];
}

/** Descripción de cada nivel del MCER y recomendaciones tras el test. */
export const LEVEL_INFO: Record<CefrLevel, LevelInfo> = {
  A1: {
    name: 'Acceso (principiante)',
    description:
      'Entiendes y usas expresiones cotidianas muy básicas: presentarte, hablar de tu familia o pedir algo sencillo, siempre que te hablen despacio.',
    recommendations: [
      {
        text: 'Afianza el presente: present simple y present continuous',
        href: '/gramatica/presente-simple-y-continuo/',
      },
      { text: 'Aprende los verbos irregulares básicos (A1–A2)', href: '/verbos-irregulares/' },
      {
        text: 'Empieza por los phrasal verbs más sencillos: get up, turn on, put on…',
        href: '/phrasal-verbs/',
      },
      { text: 'Vuelve cada día a la portada para aprender la palabra del día', href: '/' },
    ],
  },
  A2: {
    name: 'Plataforma (elemental)',
    description:
      'Te comunicas en situaciones sencillas y habituales: compras, trabajo, tu entorno. Describes tu pasado y tus planes con frases sencillas.',
    recommendations: [
      {
        text: 'Domina el pasado: past simple y past continuous',
        href: '/gramatica/pasado-simple-y-continuo/',
      },
      {
        text: 'Aprende a hablar del futuro: will, going to y present continuous',
        href: '/gramatica/futuro-will-going-to/',
      },
      {
        text: 'Practica los verbos irregulares a diario con el entrenador',
        href: '/verbos-irregulares/',
      },
      { text: 'Evita los false friends más traicioneros', href: '/false-friends/' },
    ],
  },
  B1: {
    name: 'Umbral (intermedio)',
    description:
      'Te desenvuelves en la mayoría de situaciones de un viaje, hablas de experiencias y planes y entiendes las ideas principales de textos claros sobre temas conocidos.',
    recommendations: [
      {
        text: 'Resuelve de una vez el present perfect frente al past simple',
        href: '/gramatica/present-perfect/',
      },
      { text: 'Aprende los condicionales', href: '/gramatica/condicionales/' },
      { text: 'Amplía tus phrasal verbs de nivel intermedio', href: '/phrasal-verbs/' },
      { text: 'Repasa los false friends de nivel B1 con el quiz', href: '/false-friends/' },
    ],
  },
  B2: {
    name: 'Avanzado (intermedio alto)',
    description:
      'Te comunicas con fluidez y naturalidad con hablantes nativos, entiendes textos complejos y argumentas tu punto de vista. Es el nivel del B2 First de Cambridge.',
    recommendations: [
      { text: 'Perfecciona la voz pasiva', href: '/gramatica/voz-pasiva/' },
      { text: 'Domina el estilo indirecto', href: '/gramatica/estilo-indirecto/' },
      { text: 'Afina los matices de los verbos modales', href: '/gramatica/verbos-modales/' },
      { text: 'Trabaja los phrasal verbs de nivel B2 y C1', href: '/phrasal-verbs/' },
    ],
  },
  C1: {
    name: 'Dominio operativo eficaz',
    description:
      'Te expresas con fluidez y espontaneidad, usas el idioma con flexibilidad en contextos sociales, académicos y profesionales y entiendes textos largos y exigentes.',
    recommendations: [
      {
        text: 'Repasa los condicionales mixtos y las inversiones',
        href: '/gramatica/condicionales/',
      },
      { text: 'Completa los phrasal verbs de nivel C1', href: '/phrasal-verbs/' },
      {
        text: 'Consolida los verbos irregulares menos frecuentes (nivel avanzado)',
        href: '/verbos-irregulares/',
      },
      { text: 'Lee prensa y literatura en inglés y anota las expresiones que no conozcas' },
    ],
  },
  C2: {
    name: 'Maestría',
    description:
      'Entiendes prácticamente todo lo que oyes o lees y te expresas con gran precisión, distinguiendo matices sutiles incluso en situaciones complejas.',
    recommendations: [
      { text: 'Mantén tu nivel con lectura y escucha variadas (prensa, ensayo, podcasts)' },
      {
        text: 'Pon a prueba tu precisión con los false friends más sutiles',
        href: '/false-friends/',
      },
      {
        text: 'Bate tu récord en el contrarreloj de verbos irregulares',
        href: '/verbos-irregulares/',
      },
    ],
  },
};

/**
 * Catálogo de fichas imprimibles. Se generan a partir de los datos de la web
 * (verbos, false friends, phrasal verbs, gramática y Cambridge): si amplías los datos,
 * las fichas se actualizan solas.
 */
import { getCollection, getEntry } from 'astro:content';
import verbs from '../data/irregular-verbs.json';
import falseFriends from '../data/false-friends.json';
import phrasalVerbs from '../data/phrasal-verbs.json';
import exams from '../data/cambridge-exams.json';
import { LEVEL_GROUPS, inLevelGroup, type LevelGroup } from '../lib/levels';
import type { IrregularVerb } from '../lib/verbs';
import type { FalseFriend } from '../lib/false-friends';
import type { PhrasalVerb } from '../lib/phrasal-verbs';
import {
  matchingWorksheet,
  phrasalWorksheet,
  printItems,
  verbWorksheet,
  type MatchingSheet,
  type PhrasalGapItem,
  type PrintItem,
  type VerbRow,
} from '../lib/worksheets';

export type WorksheetBody =
  | { kind: 'verbs'; rows: VerbRow[] }
  | { kind: 'matching'; sheet: MatchingSheet }
  | { kind: 'phrasal'; items: PhrasalGapItem[]; bank: string[] }
  | { kind: 'exercise'; parts: { title: string; instructions: string; items: PrintItem[] }[] };

export interface Worksheet {
  slug: string;
  /** Grupo en el índice de fichas. */
  category: string;
  /** Título de la ficha (en el papel y en el h1). */
  heading: string;
  /** Título para Google (sin el nombre de la web). */
  title: string;
  description: string;
  level: string;
  instructions: string;
  /** Página de la web donde se practica lo mismo de forma interactiva. */
  practice: { href: string; label: string };
  body: WorksheetBody;
}

export const WORKSHEET_CATEGORIES = [
  'Verbos irregulares',
  'False friends',
  'Phrasal verbs',
  'Gramática',
  'Exámenes Cambridge',
] as const;

const GROUPS: { id: Exclude<LevelGroup, 'todos'>; short: string }[] = [
  { id: 'basico', short: 'básico' },
  { id: 'intermedio', short: 'intermedio' },
  { id: 'avanzado', short: 'avanzado' },
];
const levelLabel = (g: LevelGroup) => LEVEL_GROUPS[g].label.replace(/^.*\((.*)\)$/, '$1');

let cache: Promise<Worksheet[]> | undefined;

export function getWorksheets(): Promise<Worksheet[]> {
  cache ??= (async () => {
    const list: Worksheet[] = [];

    for (const g of GROUPS) {
      const level = levelLabel(g.id);
      const slug = `verbos-irregulares-${g.id}`;
      list.push({
        slug,
        category: 'Verbos irregulares',
        heading: `Verbos irregulares: nivel ${g.short}`,
        title: `Ficha de verbos irregulares en inglés (${level}) para imprimir`,
        description: `Ficha imprimible con 20 verbos irregulares en inglés de nivel ${level}: completa el pasado y el participio. Con soluciones en hoja aparte.`,
        level,
        instructions: 'Completa el pasado simple y el participio de cada verbo.',
        practice: {
          href: '/verbos-irregulares/',
          label: 'Practica los verbos irregulares con audio',
        },
        body: {
          kind: 'verbs',
          rows: verbWorksheet(
            (verbs as IrregularVerb[]).filter((v) => inLevelGroup(v.level, g.id)),
            slug,
          ),
        },
      });
    }

    for (const g of GROUPS) {
      const level = levelLabel(g.id);
      const slug = `false-friends-${g.id}`;
      list.push({
        slug,
        category: 'False friends',
        heading: `False friends: nivel ${g.short}`,
        title: `Ficha de false friends en inglés (${level}) para imprimir`,
        description: `Ficha imprimible de false friends de nivel ${level}: relaciona cada palabra inglesa con su significado real. Con soluciones en hoja aparte.`,
        level,
        instructions:
          'Relaciona cada palabra inglesa con su significado real. ¡Cuidado: se parecen a palabras españolas que significan otra cosa!',
        practice: { href: '/false-friends/', label: 'Haz el quiz de false friends' },
        body: {
          kind: 'matching',
          sheet: matchingWorksheet(
            (falseFriends as FalseFriend[]).filter((f) => inLevelGroup(f.level, g.id)),
            slug,
          ),
        },
      });
    }

    for (const g of GROUPS) {
      const level = levelLabel(g.id);
      const slug = `phrasal-verbs-${g.id}`;
      list.push({
        slug,
        category: 'Phrasal verbs',
        heading: `Phrasal verbs: nivel ${g.short}`,
        title: `Ficha de phrasal verbs en inglés (${level}) para imprimir`,
        description: `Ficha imprimible de phrasal verbs de nivel ${level}: completa cada frase con la partícula correcta. Con banco de palabras y soluciones.`,
        level,
        instructions:
          'Completa cada frase con la partícula correcta (up, out, off…). Puedes usar las del recuadro; algunas se repiten.',
        practice: { href: '/phrasal-verbs/', label: 'Busca y practica phrasal verbs' },
        body: {
          kind: 'phrasal',
          ...phrasalWorksheet(
            (phrasalVerbs as PhrasalVerb[]).filter((p) => inLevelGroup(p.level, g.id)),
            slug,
          ),
        },
      });
    }

    const topics = (await getCollection('grammar', ({ data }) => !data.draft)).sort(
      (a, b) => a.data.order - b.data.order,
    );
    for (const t of topics) {
      const ex = await getEntry('grammarExercises', t.id);
      if (!ex) continue;
      const level = t.data.levels.join('–');
      list.push({
        slug: `gramatica-${t.id}`,
        category: 'Gramática',
        heading: t.data.heading,
        title:
          t.data.heading.length <= 40
            ? `Ficha para imprimir: ${t.data.heading}`
            : `Ficha: ${t.data.heading}`,
        description: `Ficha imprimible de gramática inglesa: ${t.data.heading} (${level}). Ejercicios con soluciones en hoja aparte.`,
        level,
        instructions: ex.data.instructions,
        practice: { href: `/gramatica/${t.id}/`, label: `Lee la explicación de ${t.data.heading}` },
        body: {
          kind: 'exercise',
          parts: [{ title: '', instructions: '', items: printItems(ex.data.items) }],
        },
      });
    }

    for (const exam of Object.values(exams)) {
      const parts = await Promise.all(
        exam.useOfEnglish.map(async (p) => {
          const entry = await getEntry('cambridge', `${exam.slug}-parte-${p.part}`);
          if (!entry) throw new Error(`Falta el ejercicio ${exam.slug}-parte-${p.part}`);
          return {
            title: entry.data.title,
            instructions: entry.data.instructions,
            items: printItems(entry.data.items),
          };
        }),
      );
      list.push({
        slug: `cambridge-${exam.slug}`,
        category: 'Exámenes Cambridge',
        heading: `${exam.name}: Use of English`,
        title: `Ficha de Use of English ${exam.name} (${exam.oldName}) para imprimir`,
        description: `Ficha imprimible con las cuatro primeras partes de Use of English del ${exam.name} (${exam.oldName}): práctica con soluciones en hoja aparte.`,
        level: exam.level,
        instructions: 'Haz las cuatro partes. Las soluciones están en la última hoja.',
        practice: {
          href: `/cambridge/${exam.slug}/`,
          label: `Hazla online con corrección al momento`,
        },
        body: { kind: 'exercise', parts },
      });
    }

    return list;
  })();
  return cache;
}

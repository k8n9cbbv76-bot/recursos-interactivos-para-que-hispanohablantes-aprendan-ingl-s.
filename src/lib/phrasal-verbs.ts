import type { Level } from './levels';
import { sample, shuffle, type Rng } from './random';

export type PhrasalType = 'separable' | 'inseparable' | 'intransitive';

export interface PhrasalVerb {
  id: string;
  verb: string;
  /** Una o varias palabras: «up», «up with», «forward to». */
  particle: string;
  meaning: string;
  /** Ejemplo con el phrasal verb entre corchetes: «She [gave up] smoking.» */
  example: string;
  exampleEs: string;
  level: Level;
  type: PhrasalType;
}

export const TYPE_LABELS: Record<PhrasalType, { label: string; help: string }> = {
  separable: {
    label: 'Separable',
    help: 'El complemento puede ir en medio: «turn the music down» o «turn down the music». Con pronombres va siempre en medio: «turn it down».',
  },
  inseparable: {
    label: 'Inseparable',
    help: 'El complemento va siempre detrás: «look after the kids», nunca «look the kids after».',
  },
  intransitive: {
    label: 'Sin complemento',
    help: 'No lleva complemento directo: «The plane took off».',
  },
};

export function phrase(pv: Pick<PhrasalVerb, 'verb' | 'particle'>): string {
  return `${pv.verb} ${pv.particle}`;
}

export interface Segment {
  text: string;
  highlight: boolean;
}

/** Divide el ejemplo en trozos normales y trozos destacados (los que van entre corchetes). */
export function parseExample(example: string): Segment[] {
  const segments: Segment[] = [];
  const re = /\[([^\]]+)\]/g;
  let last = 0;
  for (let m = re.exec(example); m; m = re.exec(example)) {
    if (m.index > last) segments.push({ text: example.slice(last, m.index), highlight: false });
    segments.push({ text: m[1]!, highlight: true });
    last = m.index + m[0].length;
  }
  if (last < example.length) segments.push({ text: example.slice(last), highlight: false });
  return segments;
}

/** El ejemplo sin corchetes. */
export function plainExample(example: string): string {
  return example.replace(/\[([^\]]+)\]/g, '$1');
}

export const GAP = '_____';

/**
 * Devuelve el ejemplo con la partícula sustituida por un hueco, o null si el ejemplo no
 * termina su último tramo entre corchetes con la partícula (los tests lo comprueban).
 *   «She [gave up] smoking.»       → «She gave _____ smoking.»
 *   «[Turn] the music [down].»     → «Turn the music _____.»
 */
export function gapSentence(pv: Pick<PhrasalVerb, 'example' | 'particle'>): string | null {
  const matches = [...pv.example.matchAll(/\[([^\]]+)\]/g)];
  const lastMatch = matches.at(-1);
  if (!lastMatch) return null;
  const content = lastMatch[1]!;
  if (!content.toLowerCase().endsWith(pv.particle.toLowerCase())) return null;
  const kept = content.slice(0, content.length - pv.particle.length);
  if (kept && !kept.endsWith(' ')) return null; // la partícula debe ser una palabra completa
  const replaced =
    pv.example.slice(0, lastMatch.index) +
    `${kept}${GAP}` +
    pv.example.slice(lastMatch.index! + lastMatch[0].length);
  return plainExample(replaced);
}

export type PvQuestionKind = 'particle' | 'meaning';

export interface PvQuestion {
  id: string;
  kind: PvQuestionKind;
  /** Enunciado: la frase con hueco o el phrasal verb. */
  text: string;
  /** Pista en español (significado o traducción). */
  hint: string;
  options: string[];
  answer: string;
  item: PhrasalVerb;
}

/**
 * Pregunta de opción múltiple:
 *  - «particle»: completa la partícula en la frase (las opciones incorrectas nunca forman otro
 *    phrasal verb de la lista con el mismo verbo, para que no haya dos respuestas válidas).
 *  - «meaning»: elige el significado del phrasal verb.
 */
export function buildPvQuestion(
  item: PhrasalVerb,
  all: readonly PhrasalVerb[],
  kind: PvQuestionKind,
  rng: Rng = Math.random,
): PvQuestion {
  if (kind === 'particle') {
    const taken = new Set(all.filter((o) => o.verb === item.verb).map((o) => o.particle));
    const pool = [...new Set(all.map((o) => o.particle))].filter((p) => !taken.has(p));
    // Preferimos distractores con el mismo número de palabras que la respuesta.
    const words = item.particle.split(' ').length;
    const similar = pool.filter((p) => p.split(' ').length === words);
    const distractors = sample(similar.length >= 3 ? similar : pool, 3, rng);
    return {
      id: item.id,
      kind,
      text: gapSentence(item) ?? plainExample(item.example),
      hint: item.exampleEs,
      options: shuffle([item.particle, ...distractors], rng),
      answer: item.particle,
      item,
    };
  }
  const pool = [...new Set(all.filter((o) => o.id !== item.id).map((o) => o.meaning))].filter(
    (m) => m !== item.meaning,
  );
  return {
    id: item.id,
    kind,
    text: phrase(item),
    hint: plainExample(item.example),
    options: shuffle([item.meaning, ...sample(pool, 3, rng)], rng),
    answer: item.meaning,
    item,
  };
}

/** Quiz de `size` preguntas que alterna los dos tipos; los prioritarios (fallados) van primero. */
export function buildPvQuiz(
  items: readonly PhrasalVerb[],
  size: number,
  rng: Rng = Math.random,
  priorityIds: readonly string[] = [],
  pool: readonly PhrasalVerb[] = items,
): PvQuestion[] {
  const first = shuffle(
    items.filter((i) => priorityIds.includes(i.id)),
    rng,
  );
  const rest = shuffle(
    items.filter((i) => !priorityIds.includes(i.id)),
    rng,
  );
  return [...first, ...rest]
    .slice(0, size)
    .map((item, i) => buildPvQuestion(item, pool, i % 2 === 0 ? 'particle' : 'meaning', rng));
}

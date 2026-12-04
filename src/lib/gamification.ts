/**
 * Gamificación: puntos (XP), niveles, rachas de días, objetivo diario y medallas.
 * Lógica pura: recibe el estado y la fecha y devuelve el estado nuevo.
 * El guardado en el navegador y los avisos en pantalla están en src/scripts/progress.ts.
 */

export const XP_CORRECT = 10;
export const XP_WRONG = 2;
export const DEFAULT_DAILY_GOAL = 20;
export const DAILY_GOAL_OPTIONS = [10, 20, 40] as const;
/** Días de actividad que se guardan (el resto se borra para no llenar el navegador). */
export const KEEP_DAYS = 400;

/** Herramientas que cuentan para la medalla «Todoterreno». */
export const TOOL_GROUPS = [
  'verbos-irregulares',
  'false-friends',
  'phrasal-verbs',
  'gramatica',
  'test-de-nivel',
] as const;

export interface Tally {
  answers: number;
  correct: number;
}

export interface ProgressState {
  xp: number;
  totals: Tally;
  /** Por herramienta, tal como llega en el evento (p. ej. «gramatica:condicionales»). */
  tools: Record<string, Tally>;
  /** Actividad por día, con clave AAAA-MM-DD en la hora local. */
  days: Record<string, Tally>;
  bestStreak: number;
  /** Aciertos seguidos ahora mismo y el récord. */
  run: number;
  bestRun: number;
  dailyGoal: number;
  /** Medallas conseguidas: id → fecha (ms). */
  badges: Record<string, number>;
}

export function emptyProgress(): ProgressState {
  return {
    xp: 0,
    totals: { answers: 0, correct: 0 },
    tools: {},
    days: {},
    bestStreak: 0,
    run: 0,
    bestRun: 0,
    dailyGoal: DEFAULT_DAILY_GOAL,
    badges: {},
  };
}

/* ---------------------------- Fechas y rachas ---------------------------- */

const pad = (n: number) => String(n).padStart(2, '0');

/** Clave del día en la hora local del visitante: «2026-12-03». */
export function dayKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** El día anterior (o posterior, con `delta` positivo) en hora local. */
export function shiftDay(date: Date, delta: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + delta, 12);
}

/**
 * Racha actual: días seguidos con práctica. Si hoy aún no has practicado,
 * la racha de ayer sigue viva (no se pierde hasta que acaba el día).
 */
export function currentStreak(days: Record<string, Tally>, now: Date): number {
  let cursor = (days[dayKey(now)]?.answers ?? 0) > 0 ? now : shiftDay(now, -1);
  let streak = 0;
  while ((days[dayKey(cursor)]?.answers ?? 0) > 0) {
    streak++;
    cursor = shiftDay(cursor, -1);
  }
  return streak;
}

/** Respuestas de hoy. */
export function todayAnswers(state: ProgressState, now: Date): number {
  return state.days[dayKey(now)]?.answers ?? 0;
}

/** Días (de los guardados) en los que se cumplió el objetivo diario. */
export function goalDays(state: ProgressState): number {
  return Object.values(state.days).filter((d) => d.answers >= state.dailyGoal).length;
}

/* -------------------------------- Niveles -------------------------------- */

export const LEVEL_NAMES = [
  'Primera página',
  'Cuaderno nuevo',
  'Lápiz afilado',
  'Subrayador amarillo',
  'Boli rojo',
  'Diccionario de bolsillo',
  'Matrícula de honor',
  'Cum laude',
] as const;

/** XP necesarios para llegar a un nivel: 0, 100, 300, 600, 1000, 1500… */
export function xpForLevel(level: number): number {
  return 50 * level * (level - 1);
}

export interface LevelInfo {
  level: number;
  name: string;
  /** XP desde el inicio del nivel actual. */
  into: number;
  /** XP que separan este nivel del siguiente. */
  span: number;
  /** 0–1. */
  progress: number;
}

export function levelFor(xp: number): LevelInfo {
  let level = 1;
  while (xp >= xpForLevel(level + 1)) level++;
  const start = xpForLevel(level);
  const span = xpForLevel(level + 1) - start;
  return {
    level,
    name: LEVEL_NAMES[Math.min(level, LEVEL_NAMES.length) - 1]!,
    into: xp - start,
    span,
    progress: (xp - start) / span,
  };
}

/* -------------------------------- Medallas ------------------------------- */

export interface Badge {
  id: string;
  name: string;
  /** Cómo se consigue (se muestra también cuando aún está bloqueada). */
  description: string;
  icon: string;
  earned(state: ProgressState, now: Date): boolean;
}

const usedGroups = (s: ProgressState) => new Set(Object.keys(s.tools).map((k) => k.split(':')[0]!));
const grammarTopics = (s: ProgressState) =>
  Object.keys(s.tools).filter((k) => k.startsWith('gramatica:')).length;

export const BADGES: Badge[] = [
  {
    id: 'primer-paso',
    name: 'Primer paso',
    description: 'Responde tu primera pregunta.',
    icon: '✎',
    earned: (s) => s.totals.answers >= 1,
  },
  {
    id: 'aciertos-50',
    name: 'Buen comienzo',
    description: 'Consigue 50 aciertos.',
    icon: '✓',
    earned: (s) => s.totals.correct >= 50,
  },
  {
    id: 'aciertos-250',
    name: 'Cuaderno lleno',
    description: 'Consigue 250 aciertos.',
    icon: '▤',
    earned: (s) => s.totals.correct >= 250,
  },
  {
    id: 'aciertos-1000',
    name: 'Mil aciertos',
    description: 'Consigue 1000 aciertos.',
    icon: '★',
    earned: (s) => s.totals.correct >= 1000,
  },
  {
    id: 'seguidas-10',
    name: 'En racha',
    description: 'Acierta 10 preguntas seguidas.',
    icon: '➜',
    earned: (s) => s.bestRun >= 10,
  },
  {
    id: 'seguidas-25',
    name: 'Imparable',
    description: 'Acierta 25 preguntas seguidas.',
    icon: '⚡',
    earned: (s) => s.bestRun >= 25,
  },
  {
    id: 'objetivo-diario',
    name: 'Deberes hechos',
    description: 'Cumple tu objetivo diario por primera vez.',
    icon: '◉',
    earned: (s) => goalDays(s) >= 1,
  },
  {
    id: 'racha-3',
    name: 'Tres días seguidos',
    description: 'Practica 3 días seguidos.',
    icon: '3',
    earned: (s) => s.bestStreak >= 3,
  },
  {
    id: 'racha-7',
    name: 'Una semana entera',
    description: 'Practica 7 días seguidos.',
    icon: '7',
    earned: (s) => s.bestStreak >= 7,
  },
  {
    id: 'racha-30',
    name: 'Un mes sin fallar',
    description: 'Practica 30 días seguidos.',
    icon: '30',
    earned: (s) => s.bestStreak >= 30,
  },
  {
    id: 'todoterreno',
    name: 'Todoterreno',
    description:
      'Practica con todas las herramientas: verbos, false friends, phrasal verbs, gramática y test de nivel.',
    icon: '◈',
    earned: (s) => TOOL_GROUPS.every((g) => usedGroups(s).has(g)),
  },
  {
    id: 'gramatica-5',
    name: 'Gramática a fondo',
    description: 'Haz los ejercicios de 5 temas de gramática distintos.',
    icon: '¶',
    earned: (s) => grammarTopics(s) >= 5,
  },
];

/* ---------------------------- Registrar respuesta ------------------------ */

export interface AnswerResult {
  state: ProgressState;
  xpGained: number;
  newBadges: Badge[];
  /** Nivel nuevo, si se ha subido. */
  levelUp?: LevelInfo;
  /** true justo en la respuesta que completa el objetivo de hoy. */
  goalReached: boolean;
}

/** Borra los días más antiguos que KEEP_DAYS. */
function pruneDays(days: Record<string, Tally>, now: Date): Record<string, Tally> {
  const limit = dayKey(shiftDay(now, -KEEP_DAYS));
  return Object.fromEntries(Object.entries(days).filter(([k]) => k >= limit));
}

export function recordAnswer(
  prev: ProgressState,
  answer: { tool: string; correct: boolean },
  now: Date,
): AnswerResult {
  const xpGained = answer.correct ? XP_CORRECT : XP_WRONG;
  const add = (t: Tally | undefined): Tally => ({
    answers: (t?.answers ?? 0) + 1,
    correct: (t?.correct ?? 0) + (answer.correct ? 1 : 0),
  });
  const today = dayKey(now);
  const run = answer.correct ? prev.run + 1 : 0;
  const days = pruneDays({ ...prev.days, [today]: add(prev.days[today]) }, now);

  const state: ProgressState = {
    ...prev,
    xp: prev.xp + xpGained,
    totals: add(prev.totals),
    tools: { ...prev.tools, [answer.tool]: add(prev.tools[answer.tool]) },
    days,
    run,
    bestRun: Math.max(prev.bestRun, run),
    badges: { ...prev.badges },
  };
  state.bestStreak = Math.max(prev.bestStreak, currentStreak(days, now));

  const newBadges = BADGES.filter((b) => !state.badges[b.id] && b.earned(state, now));
  for (const b of newBadges) state.badges[b.id] = now.getTime();

  const before = levelFor(prev.xp);
  const after = levelFor(state.xp);
  const goal = state.dailyGoal;
  return {
    state,
    xpGained,
    newBadges,
    levelUp: after.level > before.level ? after : undefined,
    goalReached: (prev.days[today]?.answers ?? 0) < goal && days[today]!.answers >= goal,
  };
}

/**
 * Actividad de las últimas semanas para el calendario, del día más antiguo a hoy.
 * Empieza en lunes: `weeks` semanas completas más los días de la semana actual.
 */
export function activityGrid(
  state: ProgressState,
  now: Date,
  weeks = 15,
): { key: string; answers: number }[] {
  const weekday = (now.getDay() + 6) % 7; // lunes = 0
  const total = (weeks - 1) * 7 + weekday + 1;
  return Array.from({ length: total }, (_, i) => {
    const key = dayKey(shiftDay(now, i - total + 1));
    return { key, answers: state.days[key]?.answers ?? 0 };
  });
}

/** Intensidad de color de un día en el calendario (0–4) según su relación con el objetivo. */
export function intensity(answers: number, goal: number): 0 | 1 | 2 | 3 | 4 {
  if (answers <= 0) return 0;
  if (answers < goal / 2) return 1;
  if (answers < goal) return 2;
  if (answers < goal * 2) return 3;
  return 4;
}

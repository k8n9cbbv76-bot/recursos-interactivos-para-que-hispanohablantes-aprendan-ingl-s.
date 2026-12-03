export type Level = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

/** Grupos de nivel que se ofrecen en los filtros de las herramientas. */
export const LEVEL_GROUPS = {
  todos: { label: 'Todos los niveles', levels: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] },
  basico: { label: 'Básico (A1–A2)', levels: ['A1', 'A2'] },
  intermedio: { label: 'Intermedio (B1)', levels: ['B1'] },
  avanzado: { label: 'Avanzado (B2–C2)', levels: ['B2', 'C1', 'C2'] },
} as const satisfies Record<string, { label: string; levels: readonly Level[] }>;

export type LevelGroup = keyof typeof LEVEL_GROUPS;

export function inLevelGroup(level: string, group: LevelGroup): boolean {
  return (LEVEL_GROUPS[group].levels as readonly string[]).includes(level);
}

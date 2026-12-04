import { describe, expect, it } from 'vitest';
import {
  activityGrid,
  BADGES,
  currentStreak,
  dayKey,
  emptyProgress,
  intensity,
  levelFor,
  recordAnswer,
  shiftDay,
  xpForLevel,
  type ProgressState,
} from '../../src/lib/gamification';

const at = (iso: string) => new Date(`${iso}T10:00:00`);

/** Responde `n` preguntas seguidas el mismo día. */
function answer(
  state: ProgressState,
  n: number,
  date: Date,
  correct = true,
  tool = 'verbos-irregulares',
) {
  let s = state;
  const results = [];
  for (let i = 0; i < n; i++) {
    const r = recordAnswer(s, { tool, correct }, date);
    results.push(r);
    s = r.state;
  }
  return { state: s, results };
}

describe('fechas', () => {
  it('usa la fecha local y cruza meses y años', () => {
    expect(dayKey(at('2026-03-05'))).toBe('2026-03-05');
    expect(dayKey(shiftDay(at('2026-03-01'), -1))).toBe('2026-02-28');
    expect(dayKey(shiftDay(at('2027-01-01'), -1))).toBe('2026-12-31');
  });
});

describe('rachas', () => {
  const days = {
    '2026-12-01': { answers: 3, correct: 2 },
    '2026-12-02': { answers: 1, correct: 1 },
  };

  it('cuenta los días seguidos hasta hoy', () => {
    expect(
      currentStreak({ ...days, '2026-12-03': { answers: 1, correct: 0 } }, at('2026-12-03')),
    ).toBe(3);
  });

  it('si hoy aún no has practicado, la racha de ayer sigue viva', () => {
    expect(currentStreak(days, at('2026-12-03'))).toBe(2);
  });

  it('se rompe si dejas pasar un día entero', () => {
    expect(currentStreak(days, at('2026-12-04'))).toBe(0);
  });

  it('registra la mejor racha al responder', () => {
    let s = emptyProgress();
    for (const d of ['2026-12-01', '2026-12-02', '2026-12-03']) s = answer(s, 1, at(d)).state;
    expect(s.bestStreak).toBe(3);
    expect(s.badges['racha-3']).toBeDefined();
    s = answer(s, 1, at('2026-12-10')).state;
    expect(s.bestStreak).toBe(3);
  });
});

describe('puntos y niveles', () => {
  it('da más puntos por acertar que por fallar (pero algo por intentarlo)', () => {
    const s = emptyProgress();
    expect(recordAnswer(s, { tool: 'x', correct: true }, at('2026-12-03')).xpGained).toBe(10);
    expect(recordAnswer(s, { tool: 'x', correct: false }, at('2026-12-03')).xpGained).toBe(2);
  });

  it('los niveles cuestan cada vez más', () => {
    expect([1, 2, 3, 4, 5].map(xpForLevel)).toEqual([0, 100, 300, 600, 1000]);
    expect(levelFor(0).level).toBe(1);
    expect(levelFor(99).level).toBe(1);
    expect(levelFor(100).level).toBe(2);
    expect(levelFor(450)).toMatchObject({ level: 3, into: 150, span: 300, progress: 0.5 });
    expect(levelFor(1_000_000).name).toBe('Cum laude');
  });

  it('avisa al subir de nivel una sola vez', () => {
    const { results } = answer(emptyProgress(), 11, at('2026-12-03'));
    expect(results.filter((r) => r.levelUp).map((r) => r.levelUp!.level)).toEqual([2]);
  });
});

describe('objetivo diario', () => {
  it('avisa justo al cumplirlo, y no después', () => {
    const { results } = answer(emptyProgress(), 25, at('2026-12-03'), false);
    const reached = results.map((r, i) => (r.goalReached ? i + 1 : 0)).filter(Boolean);
    expect(reached).toEqual([20]);
    expect(results.at(-1)!.state.badges['objetivo-diario']).toBeDefined();
  });
});

describe('medallas', () => {
  it('tienen ids únicos', () => {
    expect(new Set(BADGES.map((b) => b.id)).size).toBe(BADGES.length);
  });

  it('la primera respuesta da «Primer paso» y solo una vez', () => {
    const { results } = answer(emptyProgress(), 2, at('2026-12-03'));
    expect(results[0]!.newBadges.map((b) => b.id)).toContain('primer-paso');
    expect(results[1]!.newBadges.map((b) => b.id)).not.toContain('primer-paso');
  });

  it('cuenta aciertos seguidos y se reinicia al fallar', () => {
    let s = answer(emptyProgress(), 9, at('2026-12-03')).state;
    s = answer(s, 1, at('2026-12-03'), false).state;
    expect(s.run).toBe(0);
    expect(s.badges['seguidas-10']).toBeUndefined();
    s = answer(s, 10, at('2026-12-03')).state;
    expect(s.badges['seguidas-10']).toBeDefined();
  });

  it('«Todoterreno» exige las cinco herramientas (gramática cuenta por grupo)', () => {
    let s = emptyProgress();
    for (const tool of [
      'verbos-irregulares',
      'false-friends',
      'phrasal-verbs',
      'gramatica:voz-pasiva',
    ])
      s = answer(s, 1, at('2026-12-03'), true, tool).state;
    expect(s.badges['todoterreno']).toBeUndefined();
    s = answer(s, 1, at('2026-12-03'), true, 'test-de-nivel').state;
    expect(s.badges['todoterreno']).toBeDefined();
  });
});

describe('calendario de actividad', () => {
  it('empieza en lunes y termina hoy', () => {
    // 3 de diciembre de 2026 es jueves
    const s = answer(emptyProgress(), 3, at('2026-12-03')).state;
    const grid = activityGrid(s, at('2026-12-03'), 2);
    expect(grid).toHaveLength(7 + 4);
    expect(grid.at(-1)).toEqual({ key: '2026-12-03', answers: 3 });
    expect(grid[0]!.key).toBe('2026-11-23'); // lunes
  });

  it('gradúa la intensidad según el objetivo', () => {
    expect([0, 5, 15, 25, 50].map((n) => intensity(n, 20))).toEqual([0, 1, 2, 3, 4]);
  });

  it('borra los días muy antiguos', () => {
    let s = answer(emptyProgress(), 1, at('2025-01-01')).state;
    s = answer(s, 1, at('2026-12-03')).state;
    expect(Object.keys(s.days)).toEqual(['2026-12-03']);
  });
});

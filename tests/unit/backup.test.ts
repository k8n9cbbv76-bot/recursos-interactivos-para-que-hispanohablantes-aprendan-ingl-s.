import { describe, expect, it } from 'vitest';
import {
  clearProgress,
  createBackup,
  parseBackup,
  REMINDER_EVERY_DAYS,
  REMINDER_MIN_ANSWERS,
  REMINDER_SNOOZE_DAYS,
  restoreBackup,
  shouldRemindBackup,
  snoozeReminder,
} from '../../src/lib/backup';

function fakeStorage(initial: Record<string, string> = {}) {
  const map = new Map(Object.entries(initial));
  return {
    get length() {
      return map.size;
    },
    key: (i: number) => [...map.keys()][i] ?? null,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
    map,
  };
}

describe('copia de seguridad', () => {
  it('guarda solo las claves «ic-»', () => {
    const s = fakeStorage({ 'ic-progress': '{"v":1}', 'ic-verbs': '{}', otra: 'x' });
    const b = createBackup(s, new Date('2026-12-03T10:00:00Z'));
    expect(Object.keys(b.data).sort()).toEqual(['ic-progress', 'ic-verbs']);
    expect(b.date).toBe('2026-12-03T10:00:00.000Z');
  });

  it('se puede restaurar en otro navegador', () => {
    const origin = fakeStorage({ 'ic-progress': 'A', 'ic-verbs': 'B' });
    const text = JSON.stringify(createBackup(origin));
    const target = fakeStorage({
      'ic-progress': 'viejo',
      'ic-grammar': 'se borra',
      ajena: 'se queda',
    });
    restoreBackup(target, parseBackup(text));
    expect(Object.fromEntries(target.map)).toEqual({
      ajena: 'se queda',
      'ic-progress': 'A',
      'ic-verbs': 'B',
    });
  });

  it('rechaza archivos que no son copias', () => {
    expect(() => parseBackup('hola')).toThrow(/no es una copia/);
    expect(() => parseBackup('{"format":"otra","data":{}}')).toThrow(/Inglés Claro/);
  });

  it('ignora claves ajenas dentro de la copia', () => {
    const data = parseBackup(
      JSON.stringify({
        format: 'ingles-claro-progreso',
        version: 1,
        data: { 'ic-a': '1', malware: '2', 'ic-b': 3 },
      }),
    );
    expect(data).toEqual({ 'ic-a': '1' });
  });

  it('borra solo lo nuestro', () => {
    const s = fakeStorage({ 'ic-a': '1', otra: '2' });
    clearProgress(s);
    expect([...s.map.keys()]).toEqual(['otra']);
  });
});

describe('recordatorio de copia de seguridad', () => {
  const now = Date.UTC(2026, 11, 4);
  const day = 24 * 60 * 60 * 1000;

  it('no molesta a quien acaba de empezar', () => {
    expect(shouldRemindBackup(REMINDER_MIN_ANSWERS - 1, {}, now)).toBe(false);
    expect(shouldRemindBackup(REMINDER_MIN_ANSWERS, {}, now)).toBe(true);
  });

  it('no avisa si la última copia es reciente, y vuelve a avisar pasado un tiempo', () => {
    expect(shouldRemindBackup(100, { lastExport: now - 5 * day }, now)).toBe(false);
    expect(
      shouldRemindBackup(100, { lastExport: now - (REMINDER_EVERY_DAYS + 1) * day }, now),
    ).toBe(true);
  });

  it('«Recuérdamelo más tarde» lo oculta unos días', () => {
    const meta = snoozeReminder({}, now);
    expect(shouldRemindBackup(100, meta, now + day)).toBe(false);
    expect(shouldRemindBackup(100, meta, now + (REMINDER_SNOOZE_DAYS + 1) * day)).toBe(true);
  });
});

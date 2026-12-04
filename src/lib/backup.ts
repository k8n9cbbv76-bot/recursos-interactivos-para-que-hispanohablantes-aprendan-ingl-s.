/**
 * Copia de seguridad del progreso: todas las claves «ic-» de localStorage en un
 * archivo JSON que se puede descargar y volver a cargar (por ejemplo, en otro navegador).
 */
import { STORAGE_PREFIX } from './storage';

export const BACKUP_FORMAT = 'ingles-claro-progreso';

export interface Backup {
  format: typeof BACKUP_FORMAT;
  version: 1;
  date: string;
  data: Record<string, string>;
}

/** Forma mínima de Storage que necesitamos (así se puede probar sin navegador). */
type StorageLike = Pick<Storage, 'length' | 'key' | 'getItem' | 'setItem' | 'removeItem'>;

function ownKeys(storage: StorageLike): string[] {
  const keys: string[] = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key?.startsWith(STORAGE_PREFIX)) keys.push(key);
  }
  return keys;
}

export function createBackup(storage: StorageLike, now = new Date()): Backup {
  const data: Record<string, string> = {};
  for (const key of ownKeys(storage)) data[key] = storage.getItem(key) ?? '';
  return { format: BACKUP_FORMAT, version: 1, date: now.toISOString(), data };
}

/** Comprueba un archivo de copia. Devuelve los datos o lanza un error con un mensaje claro. */
export function parseBackup(text: string): Record<string, string> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('El archivo no es una copia de seguridad válida.');
  }
  const b = parsed as Partial<Backup>;
  if (b?.format !== BACKUP_FORMAT || typeof b.data !== 'object' || !b.data) {
    throw new Error('Este archivo no es una copia de seguridad de Inglés Claro.');
  }
  const entries = Object.entries(b.data).filter(
    ([k, v]) => k.startsWith(STORAGE_PREFIX) && typeof v === 'string',
  );
  return Object.fromEntries(entries);
}

/** Sustituye todo el progreso guardado por el de la copia. */
export function restoreBackup(storage: StorageLike, data: Record<string, string>): void {
  clearProgress(storage);
  for (const [key, value] of Object.entries(data)) storage.setItem(key, value);
}

/** Borra todas las claves «ic-» (y solo esas). */
export function clearProgress(storage: StorageLike): void {
  for (const key of ownKeys(storage)) storage.removeItem(key);
}

/* ------------------------- Recordatorio de copia ------------------------- */

/** Respuestas a partir de las cuales merece la pena recordar la copia. */
export const REMINDER_MIN_ANSWERS = 30;
/** Si la última copia es más antigua que esto, se vuelve a recordar. */
export const REMINDER_EVERY_DAYS = 30;
/** «Recuérdamelo más tarde» lo oculta durante estos días. */
export const REMINDER_SNOOZE_DAYS = 14;

const DAY = 24 * 60 * 60 * 1000;

export interface BackupMeta {
  /** Fecha (ms) de la última copia descargada. */
  lastExport?: number;
  /** Hasta cuándo (ms) no se muestra el recordatorio. */
  snoozedUntil?: number;
}

/**
 * ¿Mostramos el aviso «descarga una copia»? Solo a quien ya ha practicado bastante,
 * no ha descargado una copia reciente y no ha pedido que se le recuerde más tarde.
 */
export function shouldRemindBackup(answers: number, meta: BackupMeta, now: number): boolean {
  if (answers < REMINDER_MIN_ANSWERS) return false;
  if (meta.snoozedUntil && now < meta.snoozedUntil) return false;
  if (meta.lastExport && now - meta.lastExport < REMINDER_EVERY_DAYS * DAY) return false;
  return true;
}

export function snoozeReminder(meta: BackupMeta, now: number): BackupMeta {
  return { ...meta, snoozedUntil: now + REMINDER_SNOOZE_DAYS * DAY };
}

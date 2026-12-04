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

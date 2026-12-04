/**
 * Guardado en el navegador (localStorage), sin cuentas de usuario.
 * Todas las claves empiezan por «ic-». Si el navegador no permite guardar
 * (modo privado estricto, almacenamiento lleno…), la web sigue funcionando sin guardar.
 */

export const STORAGE_PREFIX = 'ic-';

export interface Store<T> {
  load(): T;
  save(value: T): void;
  clear(): void;
}

function getStorage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

/**
 * Crea un almacén con valores por defecto. Si los datos guardados están corruptos o son
 * de otra versión, se descartan y se usan los valores por defecto.
 */
export function createStore<T extends object>(
  name: string,
  defaults: () => T,
  version = 1,
  storage: Storage | null = getStorage(),
): Store<T> {
  const key = `${STORAGE_PREFIX}${name}`;
  return {
    load() {
      try {
        const raw = storage?.getItem(key);
        if (!raw) return defaults();
        const parsed = JSON.parse(raw) as { v?: number; data?: T };
        if (parsed.v !== version || typeof parsed.data !== 'object' || !parsed.data) {
          return defaults();
        }
        return { ...defaults(), ...parsed.data };
      } catch {
        return defaults();
      }
    },
    save(value) {
      try {
        storage?.setItem(key, JSON.stringify({ v: version, data: value }));
      } catch {
        /* sin espacio o sin permiso: seguimos sin guardar */
      }
    },
    clear() {
      try {
        storage?.removeItem(key);
      } catch {
        /* nada que hacer */
      }
    },
  };
}

import { describe, expect, it } from 'vitest';
import { createStore } from '../../src/lib/storage';

function memoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (k) => data.get(k) ?? null,
    key: (i) => [...data.keys()][i] ?? null,
    removeItem: (k) => void data.delete(k),
    setItem: (k, v) => void data.set(k, String(v)),
  };
}

describe('createStore', () => {
  it('guarda y recupera datos con el prefijo ic-', () => {
    const storage = memoryStorage();
    const store = createStore('prueba', () => ({ points: 0 }), 1, storage);
    store.save({ points: 7 });
    expect(store.load()).toEqual({ points: 7 });
    expect(storage.getItem('ic-prueba')).toContain('"points":7');
  });
  it('usa los valores por defecto si no hay nada guardado', () => {
    const store = createStore('vacio', () => ({ points: 0 }), 1, memoryStorage());
    expect(store.load()).toEqual({ points: 0 });
  });
  it('descarta datos corruptos o de otra versión', () => {
    const storage = memoryStorage();
    storage.setItem('ic-roto', '{no es json');
    expect(createStore('roto', () => ({ a: 1 }), 1, storage).load()).toEqual({ a: 1 });
    storage.setItem('ic-viejo', JSON.stringify({ v: 1, data: { a: 5 } }));
    expect(createStore('viejo', () => ({ a: 1 }), 2, storage).load()).toEqual({ a: 1 });
  });
  it('añade campos nuevos de los valores por defecto', () => {
    const storage = memoryStorage();
    storage.setItem('ic-x', JSON.stringify({ v: 1, data: { a: 5 } }));
    expect(createStore('x', () => ({ a: 1, b: 2 }), 1, storage).load()).toEqual({ a: 5, b: 2 });
  });
  it('funciona (sin guardar) si no hay almacenamiento disponible', () => {
    const store = createStore('nada', () => ({ a: 1 }), 1, null);
    store.save({ a: 9 });
    expect(store.load()).toEqual({ a: 1 });
  });
});

import { describe, expect, it } from 'vitest';
import { buildTitle, canonicalUrl, clampDescription } from '../../src/lib/seo';

describe('buildTitle', () => {
  it('añade el nombre de la web', () => {
    expect(buildTitle('Aviso legal')).toBe('Aviso legal | Inglés Claro');
  });
  it('no duplica el nombre si ya lo incluye', () => {
    expect(buildTitle('Inglés Claro: portada')).toBe('Inglés Claro: portada');
  });
  it('usa nombre y lema si no hay título', () => {
    expect(buildTitle()).toContain('Inglés Claro');
  });
});

describe('canonicalUrl', () => {
  const base = 'https://ejemplo.com';
  it('añade barra final y quita parámetros', () => {
    expect(canonicalUrl('/contacto?utm=x#form', base)).toBe('https://ejemplo.com/contacto/');
  });
  it('respeta los archivos con extensión', () => {
    expect(canonicalUrl('/robots.txt', base)).toBe('https://ejemplo.com/robots.txt');
  });
});

describe('clampDescription', () => {
  it('deja intactas las descripciones cortas', () => {
    expect(clampDescription('Hola  mundo')).toBe('Hola mundo');
  });
  it('recorta sin partir palabras y añade puntos suspensivos', () => {
    const out = clampDescription('palabra '.repeat(40));
    expect(out.length).toBeLessThanOrEqual(155);
    expect(out.endsWith('palabra…')).toBe(true);
  });
});

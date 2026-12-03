import { describe, expect, it } from 'vitest';
import { checkAnswer, levenshtein, normalize } from '../../src/lib/answers';

describe('normalize', () => {
  it('ignora mayúsculas, espacios y apóstrofos tipográficos', () => {
    expect(normalize('  Don’t   GO ')).toBe("don't go");
  });
});

describe('levenshtein', () => {
  it('cuenta los cambios de letra', () => {
    expect(levenshtein('began', 'began')).toBe(0);
    expect(levenshtein('begun', 'began')).toBe(1);
    expect(levenshtein('brought', 'bought')).toBe(1);
    expect(levenshtein('', 'abc')).toBe(3);
  });
});

describe('checkAnswer', () => {
  it('acepta la forma correcta sin importar mayúsculas ni espacios', () => {
    expect(checkAnswer(' Went ', ['went'])).toBe('correct');
  });
  it('acepta cualquiera de las variantes', () => {
    expect(checkAnswer('learned', ['learnt', 'learned'])).toBe('correct');
    expect(checkAnswer('learnt', ['learnt', 'learned'])).toBe('correct');
  });
  it('acepta varias formas separadas por barra, coma u «or»', () => {
    expect(checkAnswer('was/were', ['was', 'were'])).toBe('correct');
    expect(checkAnswer('were, was', ['was', 'were'])).toBe('correct');
    expect(checkAnswer('was or were', ['was', 'were'])).toBe('correct');
  });
  it('rechaza si alguna de las formas escritas es incorrecta', () => {
    expect(checkAnswer('was/been', ['was', 'were'])).toBe('wrong');
  });
  it('marca como «casi» una errata de una letra', () => {
    expect(checkAnswer('writen', ['written'])).toBe('almost');
    expect(checkAnswer('bougth', ['bought'])).toBe('wrong'); // dos cambios
  });
  it('no da «casi» en palabras muy cortas, donde una letra cambia la palabra', () => {
    expect(checkAnswer('rat', ['ran'])).toBe('wrong');
  });
  it('trata la respuesta vacía como fallo', () => {
    expect(checkAnswer('   ', ['went'])).toBe('wrong');
  });
  it('detecta el error típico de regularizar', () => {
    expect(checkAnswer('goed', ['went'])).toBe('wrong');
  });
});

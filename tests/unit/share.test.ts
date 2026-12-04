import { describe, expect, it } from 'vitest';
import { shareMessage, shareUrl } from '../../src/lib/share';

describe('compartir', () => {
  it('limpia la URL y une el mensaje', () => {
    expect(shareUrl('/test-de-nivel/?x=1#test', 'https://ingles-claro.pages.dev')).toBe(
      'https://ingles-claro.pages.dev/test-de-nivel/',
    );
    expect(shareMessage(' He sacado un B1. ', 'https://a.b/')).toBe(
      'He sacado un B1. https://a.b/',
    );
  });
});

import { describe, expect, it } from 'vitest';
import {
  adClient,
  adsTxt,
  isValidSlot,
  normalizePublisherId,
  shouldShowAd,
} from '../../src/lib/ads';
import { analyticsAllowed, consentResolved, GOOGLE_VENDOR_ID } from '../../src/lib/consent';
import { ADS } from '../../src/config/ads';

describe('ID de editor de AdSense', () => {
  it('acepta las dos formas y limpia espacios', () => {
    expect(normalizePublisherId(' pub-1234567890123456 ')).toBe('pub-1234567890123456');
    expect(normalizePublisherId('ca-pub-1234567890123456')).toBe('pub-1234567890123456');
    expect(adClient('pub-1234567890123456')).toBe('ca-pub-1234567890123456');
  });

  it('rechaza lo vacío o mal escrito', () => {
    expect(normalizePublisherId('')).toBe('');
    expect(normalizePublisherId('pub-XXXX')).toBe('');
    expect(normalizePublisherId('[TU ID]')).toBe('');
    expect(adClient('')).toBe('');
  });

  it('solo muestra anuncios con ID y número de bloque válidos', () => {
    expect(isValidSlot('1234567890')).toBe(true);
    expect(isValidSlot('abc')).toBe(false);
    expect(shouldShowAd('pub-1234567890123456', '1234567890')).toBe(true);
    expect(shouldShowAd('', '1234567890')).toBe(false);
    expect(shouldShowAd('pub-1234567890123456', '')).toBe(false);
  });

  it('genera ads.txt con el formato de Google', () => {
    expect(adsTxt('ca-pub-1234567890123456')).toBe(
      'google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n',
    );
    expect(adsTxt('')).toMatch(/^#/);
  });

  it('la configuración publicada es válida (vacía o con formato correcto)', () => {
    expect(ADS.publisherId === '' || normalizePublisherId(ADS.publisherId) !== '').toBe(true);
    for (const slot of Object.values(ADS.slots)) {
      expect(slot === '' || isValidSlot(slot)).toBe(true);
    }
  });
});

describe('consentimiento para Google Analytics', () => {
  const tc = (purposes: number[], google = true, status = 'useractioncomplete') => ({
    gdprApplies: true,
    eventStatus: status,
    purpose: { consents: Object.fromEntries(purposes.map((p) => [p, true])) },
    vendor: { consents: { [GOOGLE_VENDOR_ID]: google } },
  });

  it('fuera de la UE no hace falta consentimiento', () => {
    expect(analyticsAllowed({ gdprApplies: false })).toBe(true);
  });

  it('dentro de la UE exige las finalidades 1 y 8 y aceptar a Google', () => {
    expect(analyticsAllowed(tc([1, 8]))).toBe(true);
    expect(analyticsAllowed(tc([1]))).toBe(false);
    expect(analyticsAllowed(tc([8]))).toBe(false);
    expect(analyticsAllowed(tc([1, 8], false))).toBe(false);
  });

  it('no carga nada mientras la persona no ha decidido', () => {
    expect(consentResolved(tc([1, 8], true, 'cmpuishown'))).toBe(false);
    expect(analyticsAllowed(tc([1, 8], true, 'cmpuishown'))).toBe(false);
  });
});

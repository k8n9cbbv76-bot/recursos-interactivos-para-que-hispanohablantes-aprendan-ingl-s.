/**
 * Consentimiento (lógica pura). El mensaje de consentimiento de Google sigue el
 * estándar TCF v2.2 del IAB Europe; aquí decidimos, a partir de su respuesta,
 * si se puede cargar Google Analytics.
 */

/** Número de Google en la lista de proveedores del IAB (Global Vendor List). */
export const GOOGLE_VENDOR_ID = 755;

/** Lo que necesitamos de la respuesta de __tcfapi (objeto «TCData»). */
export interface TcDataLike {
  gdprApplies?: boolean;
  eventStatus?: string;
  purpose?: { consents?: Record<string | number, boolean> };
  vendor?: { consents?: Record<string | number, boolean> };
}

/** ¿La persona ya ha decidido (o no hace falta que decida)? */
export function consentResolved(tc: TcDataLike): boolean {
  return (
    tc.gdprApplies === false ||
    tc.eventStatus === 'tcloaded' ||
    tc.eventStatus === 'useractioncomplete'
  );
}

/**
 * ¿Se puede cargar Google Analytics?
 * - Fuera de la UE/EEE (gdprApplies = false): sí.
 * - Dentro: solo si ha aceptado guardar información en el dispositivo (finalidad 1),
 *   medir el rendimiento del contenido (finalidad 8) y al proveedor Google.
 */
export function analyticsAllowed(tc: TcDataLike): boolean {
  if (tc.gdprApplies === false) return true;
  if (!consentResolved(tc)) return false;
  const p = tc.purpose?.consents ?? {};
  const v = tc.vendor?.consents ?? {};
  return Boolean(p[1] && p[8] && v[GOOGLE_VENDOR_ID]);
}

/** Valores iniciales de Consent Mode v2: todo denegado hasta que la persona decida. */
export const CONSENT_DEFAULTS = {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied',
  functionality_storage: 'granted',
  security_storage: 'granted',
  wait_for_update: 500,
} as const;

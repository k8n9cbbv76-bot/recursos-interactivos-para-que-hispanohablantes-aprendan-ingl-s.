/**
 * ANALÍTICA
 * ------------------------------------------------------------------
 * Hay dos herramientas y puedes usar las dos a la vez
 * (diferencias explicadas en docs/anuncios-y-analitica.md):
 *
 * - Google Analytics 4: muy completo, pero usa cookies, así que SOLO se carga
 *   después de que la persona acepte en el mensaje de consentimiento de Google.
 *   Ese mensaje lo muestra AdSense, así que GA4 necesita también el ID de
 *   editor en src/config/ads.ts.
 *
 * - Cloudflare Web Analytics: más sencillo, sin cookies y sin consentimiento.
 *   Lo más fácil es activarlo con un clic en el panel de Cloudflare Pages
 *   (entonces deja `cloudflareToken` vacío). Rellena el token solo si
 *   Cloudflare te lo pide para un dominio que no gestiona.
 */
export const ANALYTICS = {
  /** ID de medición de GA4: «G-XXXXXXXXXX». Vacío = no se usa GA4. */
  ga4MeasurementId: '',
  /** Token de Cloudflare Web Analytics (opcional, ver arriba). */
  cloudflareToken: '',
} as const;

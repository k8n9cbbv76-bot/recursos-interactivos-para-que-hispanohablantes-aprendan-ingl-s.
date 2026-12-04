/**
 * Utilidades de publicidad (lógica pura): validar el ID de editor,
 * decidir si se muestra un anuncio y generar ads.txt.
 */

/** Identificador de Google para ads.txt (es el mismo para todos los editores de AdSense). */
export const GOOGLE_CERT_ID = 'f08c47fec0942fa0';

/**
 * Normaliza el ID de editor: acepta «pub-123…», «ca-pub-123…» o con espacios.
 * Devuelve «pub-123…» o '' si está vacío o no tiene el formato correcto.
 */
export function normalizePublisherId(raw: string): string {
  const match = raw.trim().match(/^(?:ca-)?(pub-\d{10,20})$/);
  return match ? match[1]! : '';
}

/** Valor del atributo data-ad-client y del parámetro client: «ca-pub-…». */
export function adClient(publisherId: string): string {
  const id = normalizePublisherId(publisherId);
  return id ? `ca-${id}` : '';
}

/** El número de bloque de anuncios es una cadena de 10 dígitos aprox. */
export function isValidSlot(slot: string): boolean {
  return /^\d{6,12}$/.test(slot.trim());
}

/** ¿Se muestra el anuncio de esta ubicación? Solo con ID de editor y número de bloque válidos. */
export function shouldShowAd(publisherId: string, slot: string): boolean {
  return Boolean(normalizePublisherId(publisherId)) && isValidSlot(slot);
}

/** Contenido de /ads.txt. Sin ID de editor, solo un comentario explicativo. */
export function adsTxt(publisherId: string): string {
  const id = normalizePublisherId(publisherId);
  if (!id) {
    return '# Añade tu ID de editor de AdSense en src/config/ads.ts y este archivo se rellenará solo.\n';
  }
  return `google.com, ${id}, DIRECT, ${GOOGLE_CERT_ID}\n`;
}

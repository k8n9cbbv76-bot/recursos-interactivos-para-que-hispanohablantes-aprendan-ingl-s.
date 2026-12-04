/** Textos para compartir resultados (lógica pura, sin DOM). */

/** Une el texto y el enlace como se pegaría en WhatsApp o en un correo. */
export function shareMessage(text: string, url: string): string {
  return `${text.trim()} ${url}`.trim();
}

/** URL absoluta a partir de una ruta y del origen de la web, sin anclas ni parámetros. */
export function shareUrl(path: string, origin: string): string {
  const url = new URL(path, origin);
  url.hash = '';
  url.search = '';
  return url.href;
}

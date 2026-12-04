/**
 * Genera una imagen PNG para redes sociales por cada página de getOgEntries().
 * Ejemplo: /og/gramatica/condicionales.png
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { getOgEntries, ogImagePath, type OgEntry } from '../../utils/content';
import { renderOgImage } from '../../utils/og-image';

export const getStaticPaths = (async () => {
  const entries = await getOgEntries();
  return [...entries].map(([path, entry]) => ({
    params: { slug: ogImagePath(path).replace(/^\/og\/|\.png$/g, '') },
    props: { entry },
  }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const png = await renderOgImage((props as { entry: OgEntry }).entry);
  return new Response(png as BodyInit, { headers: { 'Content-Type': 'image/png' } });
};

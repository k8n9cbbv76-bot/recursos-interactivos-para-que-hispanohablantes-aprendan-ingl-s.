/** /ads.txt: declara qué cuenta de AdSense puede vender anuncios en esta web. */
import type { APIRoute } from 'astro';
import { ADS } from '../config/ads';
import { adsTxt } from '../lib/ads';

export const GET: APIRoute = () =>
  new Response(adsTxt(ADS.publisherId), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });

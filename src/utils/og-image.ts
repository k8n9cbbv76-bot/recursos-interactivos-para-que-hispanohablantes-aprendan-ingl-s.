/**
 * Dibuja las imágenes para redes sociales (1200 × 630 px) al compilar la web,
 * con el mismo estilo «Cuaderno de clase» que /og-default.png.
 * satori convierte el diseño en SVG y resvg lo pasa a PNG.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import type { OgEntry } from './content';

const WIDTH = 1200;
const HEIGHT = 630;

// Colores del sistema de diseño (src/styles/global.css), modo claro.
const C = {
  paper: '#fbf7ef',
  ink: '#1e2a4a',
  rule: '#ece2cf',
  margin: '#e8a29c',
  highlight: '#f6de7a',
  error: '#b3261e',
  redPen: '#d6453d',
};

const font = (pkg: string, file: string) =>
  readFileSync(join(process.cwd(), 'node_modules', pkg, 'files', file));

let fonts: Parameters<typeof satori>[1]['fonts'] | undefined;
function loadFonts() {
  fonts ??= [
    {
      name: 'Fraunces',
      data: font('@fontsource/fraunces', 'fraunces-latin-700-normal.woff'),
      weight: 700,
      style: 'normal',
    },
    {
      name: 'Atkinson',
      data: font(
        '@fontsource/atkinson-hyperlegible',
        'atkinson-hyperlegible-latin-700-normal.woff',
      ),
      weight: 700,
      style: 'normal',
    },
  ];
  return fonts;
}

// Bocadillo del logotipo (sin las letras, que se escriben encima con la fuente real).
const bubble = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path d="M8.5 7.5c9-1.4 22.6-1.6 31.4-.3 2.4.4 3.9 2.2 4 4.6.4 6.3.3 12.8-.3 18.7-.2 2.3-2 4-4.3 4.2-5.2.4-10.9.5-15.6.4L14 42.5l1.2-7.8c-2.2-.1-4.4-.3-6.4-.6-2.2-.4-3.8-2.1-4-4.3-.5-5.9-.5-12 .1-18 .2-2.2 1.6-3.9 3.6-4.3Z" fill="${C.highlight}" stroke="${C.ink}" stroke-width="2.6" stroke-linejoin="round"/><path d="M33 12.5l2.4 2.6 5-6" fill="none" stroke="${C.redPen}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
)}`;

type Node = { type: string; props: Record<string, unknown> & { style?: Record<string, unknown> } };
const h = (type: string, style: Record<string, unknown>, children?: unknown, extra = {}): Node => ({
  type,
  props: { style, children, ...extra },
});

/** Tamaño del título según su longitud, para que quepa en 3 líneas como mucho. */
export function titleSize(title: string): number {
  if (title.length <= 30) return 84;
  if (title.length <= 55) return 70;
  if (title.length <= 80) return 58;
  return 50;
}

function layout({ kicker, title }: OgEntry): Node {
  return h(
    'div',
    {
      width: WIDTH,
      height: HEIGHT,
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
      backgroundColor: C.paper,
      // Renglones del cuaderno
      backgroundImage: `repeating-linear-gradient(180deg, transparent 0px, transparent 52px, ${C.rule} 52px, ${C.rule} 53px)`,
      fontFamily: 'Atkinson',
      color: C.ink,
    },
    [
      h('div', {
        position: 'absolute',
        left: 60,
        top: 0,
        bottom: 0,
        width: 3,
        backgroundColor: C.margin,
      }),
      h(
        'div',
        {
          position: 'absolute',
          left: 110,
          top: 66,
          fontSize: 32,
          fontWeight: 700,
          color: C.error,
          display: 'flex',
        },
        kicker,
      ),
      h(
        'div',
        {
          position: 'absolute',
          left: 110,
          right: 90,
          top: 120,
          bottom: 150,
          display: 'flex',
          alignItems: 'center',
          fontFamily: 'Fraunces',
          fontSize: titleSize(title),
          lineHeight: 1.12,
          letterSpacing: -1,
        },
        title,
      ),
      h(
        'div',
        { position: 'absolute', left: 110, bottom: 48, display: 'flex', alignItems: 'center' },
        [
          h(
            'div',
            { display: 'flex', position: 'relative', width: 84, height: 84, marginRight: 22 },
            [
              h('img', { width: 84, height: 84 }, undefined, {
                src: bubble,
                width: 84,
                height: 84,
              }),
              h(
                'div',
                {
                  position: 'absolute',
                  left: 14,
                  top: 18,
                  width: 48,
                  display: 'flex',
                  justifyContent: 'center',
                  fontFamily: 'Fraunces',
                  fontSize: 30,
                },
                'En',
              ),
            ],
          ),
          h('div', { display: 'flex', fontFamily: 'Fraunces', fontSize: 46, letterSpacing: -1 }, [
            h('span', { marginRight: 14 }, 'Inglés'),
            h(
              'span',
              { backgroundImage: `linear-gradient(transparent 55%, ${C.highlight} 55%)` },
              'Claro',
            ),
          ]),
        ],
      ),
    ],
  );
}

/** Devuelve el PNG de la imagen OG de una página. */
export async function renderOgImage(entry: OgEntry): Promise<Uint8Array> {
  // satori acepta objetos con la forma de los elementos de React.
  const svg = await satori(layout(entry) as unknown as Parameters<typeof satori>[0], {
    width: WIDTH,
    height: HEIGHT,
    fonts: loadFonts(),
  });
  return new Resvg(svg, { fitTo: { mode: 'width', value: WIDTH } }).render().asPng();
}

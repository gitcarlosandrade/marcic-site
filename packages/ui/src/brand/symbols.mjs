// Símbolos das duas marcas (R-08, 2ª rodada: refeitos depois da recusa do desenho anterior): duas propostas por marca,
// escolha do proprietário até 2026-12-24. Cada símbolo é uma função das cores: no site recebe
// `var(--symbol-*)` (definidos no tema de cada marca); nos arquivos soltos, hexadecimais.
// Área do desenho: 48 x 48. Tech = a letra M da própria fonte dos títulos; Games = adesivo e orbe do jogo, em amarelo, ciano e rosa.

import { GLYPH_M, GLYPH_M_ITALIC } from "./glyphs.mjs";

/** @typedef {{ ink: string, one: string, two: string, three: string, edge: string }} Colors */

/** Letra da fonte (eixo y para cima) encaixada numa caixa: altura `h` (unidades do desenho), centro em `cx`, linha de base em `base`. */
const placeGlyph = (g, { h, cx, base }) => {
  const [x0, y0, x1, y1] = g.bbox;
  const k = h / (y1 - y0);
  const tx = cx - ((x0 + x1) / 2) * k;
  return `translate(${+tx.toFixed(2)} ${+(base + y0 * k).toFixed(2)}) scale(${+k.toFixed(5)} ${+(-k).toFixed(5)})`;
};

export const SYMBOLS = {
  tech: {
    // A "ponto final": o M da Instrument Serif (a fonte dos títulos) com o ponto verde-petróleo da direção visual.
    a: {
      name: "M com ponto",
      body: (c) =>
        `<path transform="${placeGlyph(GLYPH_M, { h: 32, cx: 19, base: 41 })}" d="${GLYPH_M.d}" fill="${c.one}" stroke="${c.one}" stroke-width="18" stroke-linejoin="round"/>` +
        `<circle cx="40" cy="38" r="4" fill="${c.two}"/>`,
    },
    // B "selo": o M em itálico (o mesmo itálico que destaca as palavras dos títulos), em papel, sobre um selo verde-petróleo.
    b: {
      name: "M itálico",
      body: (c) =>
        `<rect x="2" y="2" width="44" height="44" rx="12" fill="${c.two}"/>` +
        `<path transform="${placeGlyph(GLYPH_M_ITALIC, { h: 27, cx: 24, base: 35.5 })}" d="${GLYPH_M_ITALIC.d}" fill="${c.three}" stroke="${c.three}" stroke-width="14" stroke-linejoin="round"/>`,
    },
  },
  games: {
    // A "M adesivo": M gordo em amarelo, com contorno escuro e sombra rosa deslocada, como um adesivo do jogo.
    a: {
      name: "M adesivo",
      body: (c) => {
        const m = "M11 36V13.5L24 27l13-13.5V36";
        const line = (w, col, dx = 0, dy = 0) => `<path d="${m}" transform="translate(${dx} ${dy})" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
        return line(13, c.three, 2.2, 3) + line(13, c.ink) + line(8.4, c.one);
      },
    },
    // B "orbe": esfera ciano brilhante, como os orbes do jogo, com uma faísca amarela.
    b: {
      name: "Orbe",
      body: (c) =>
        `<defs><radialGradient id="mg-orb" cx="36%" cy="30%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset="0.28" stop-color="${c.two}"/><stop offset="1" stop-color="${c.two}"/></radialGradient>` +
        `<radialGradient id="mg-shade" cx="50%" cy="50%" r="50%"><stop offset="0.7" stop-color="${c.ink}" stop-opacity="0"/><stop offset="1" stop-color="${c.ink}" stop-opacity="0.55"/></radialGradient></defs>` +
        `<circle cx="22" cy="26" r="17" fill="url(#mg-orb)"/><circle cx="22" cy="26" r="17" fill="url(#mg-shade)"/>` +
        `<ellipse cx="16.5" cy="18.5" rx="5" ry="3" transform="rotate(-30 16.5 18.5)" fill="#fff" opacity="0.85"/>` +
        `<path d="M38 4l2 5.5 5.5 2-5.5 2-2 5.5-2-5.5-5.5-2 5.5-2z" fill="${c.one}" stroke="${c.ink}" stroke-width="1.4" stroke-linejoin="round"/>`,
    },
  },
};

/** Cores do site (tokens CSS), para o símbolo embutido na página. */
export const CSS_COLORS = {
  ink: "var(--symbol-ink)",
  one: "var(--symbol-1)",
  two: "var(--symbol-2)",
  three: "var(--symbol-3)",
  edge: "var(--symbol-edge)",
};

/** Cores literais de cada marca (as mesmas dos temas), para os arquivos soltos (favicon, logotipo). */
export const FILE_COLORS = {
  tech: { ink: "#f6f2ea", one: "#f6f2ea", two: "#eab875", three: "#0c0b16", edge: "#eab875" },
  games: { ink: "#120a33", one: "#ffc72c", two: "#38d5ff", three: "#ff4f9a", edge: "#b98a00" },
};

export function symbolSvg(brand, variant, colors, { size, title } = {}) {
  const s = SYMBOLS[brand][variant];
  const dims = size ? ` width="${size}" height="${size}"` : "";
  const label = title ? `<title>${title}</title>` : "";
  const a11y = title ? ' role="img"' : ' aria-hidden="true" focusable="false"';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"${dims}${a11y}>${label}${s.body(colors)}</svg>`;
}

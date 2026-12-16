// Símbolos das duas marcas (R-08, refeitos para a direção visual rev. 2): duas propostas por marca,
// escolha do proprietário até 2026-12-24. Cada símbolo é uma função das cores: no site recebe
// `var(--symbol-*)` (definidos no tema de cada marca); nos arquivos soltos, hexadecimais.
// Área do desenho: 48 x 48. Tech = editorial e acolhedora, sem laranja; Games = peça de jogo, em amarelo, ciano e rosa.

/** @typedef {{ ink: string, one: string, two: string, three: string, edge: string }} Colors */

export const SYMBOLS = {
  tech: {
    // A "arcos": um "m" feito de dois arcos, como duas pessoas lado a lado, com um ponto verde-petróleo.
    a: {
      name: "Arcos",
      body: (c) =>
        `<path d="M9 39V25a7.5 7.5 0 0 1 15 0v14M24 25a7.5 7.5 0 0 1 15 0v14" fill="none" stroke="${c.one}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<circle cx="37" cy="10" r="4" fill="${c.two}"/>`,
    },
    // B "selo": o mesmo "m" de dois arcos, em papel, sobre um selo verde-petróleo de cantos arredondados.
    b: {
      name: "Selo",
      body: (c) =>
        `<rect x="4" y="4" width="40" height="40" rx="11" fill="${c.two}"/>` +
        `<path d="M13 35V25a6 6 0 0 1 12 0v10M25 25a6 6 0 0 1 12 0v10" fill="none" stroke="${c.three}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>`,
    },
  },
  games: {
    // A "bloco": peça amarela com a sombra dura do botão do jogo e um "M" em zigue-zague.
    a: {
      name: "Bloco",
      body: (c) =>
        `<rect x="6" y="10" width="36" height="34" rx="9" fill="${c.edge}"/>` +
        `<rect x="6" y="5" width="36" height="34" rx="9" fill="${c.one}"/>` +
        `<path d="M14 31V16l10 9 10-9v15" fill="none" stroke="${c.ink}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<circle cx="40" cy="8" r="5" fill="${c.two}"/>`,
    },
    // B "peças": círculo rosa, quadrado ciano e uma bolinha amarela, como peças soltas sobre a mesa.
    b: {
      name: "Peças",
      body: (c) =>
        `<rect x="19" y="19" width="24" height="24" rx="6" fill="${c.two}" stroke="${c.ink}" stroke-width="2.5"/>` +
        `<circle cx="18" cy="19" r="13" fill="${c.three}" stroke="${c.ink}" stroke-width="2.5"/>` +
        `<circle cx="38" cy="9" r="5.5" fill="${c.one}" stroke="${c.ink}" stroke-width="2.5"/>`,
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
  tech: { ink: "#15140f", one: "#15140f", two: "#0b5f63", three: "#f3efe6", edge: "#0b5f63" },
  games: { ink: "#120a33", one: "#ffc72c", two: "#38d5ff", three: "#ff4f9a", edge: "#b98a00" },
};

export function symbolSvg(brand, variant, colors, { size, title } = {}) {
  const s = SYMBOLS[brand][variant];
  const dims = size ? ` width="${size}" height="${size}"` : "";
  const label = title ? `<title>${title}</title>` : "";
  const a11y = title ? ' role="img"' : ' aria-hidden="true" focusable="false"';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"${dims}${a11y}>${label}${s.body(colors)}</svg>`;
}

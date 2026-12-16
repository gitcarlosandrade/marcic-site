// Símbolos das duas marcas (T-40): duas propostas por marca, escolha do proprietário até 2026-12-24.
// Cada símbolo é uma função das cores: no site recebe `var(--token)`; nos arquivos soltos, hexadecimais.
// Área do desenho: 48 x 48. Tech = forma humana e acolhedora; Games = forma própria do estúdio.

/** @typedef {{ ink: string, primary: string, accent: string, secondary: string }} Colors */

export const SYMBOLS = {
  tech: {
    // A "arcos": um "m" feito de dois arcos, como duas pessoas lado a lado, com um ponto de calor.
    a: {
      name: "Arcos",
      body: (c) =>
        `<path d="M9 39V25a7.5 7.5 0 0 1 15 0v14M24 25a7.5 7.5 0 0 1 15 0v14" fill="none" stroke="${c.primary}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<circle cx="37" cy="10" r="4" fill="${c.accent}"/>`,
    },
    // B "acolhida": uma pessoa de frente, cabeça e ombros, com um ponto de calor no peito.
    b: {
      name: "Acolhida",
      body: (c) =>
        `<circle cx="24" cy="13" r="7" fill="${c.primary}"/>` +
        `<path d="M8 41c0-9 7-15 16-15s16 6 16 15z" fill="${c.primary}"/>` +
        `<circle cx="24" cy="34" r="3.2" fill="${c.accent}"/>`,
    },
  },
  games: {
    // A "bloco": peça de jogo com contorno e sombra dura, com um "M" em zigue-zague.
    a: {
      name: "Bloco",
      body: (c) =>
        `<rect x="9" y="9" width="34" height="34" rx="9" fill="${c.ink}"/>` +
        `<rect x="5" y="5" width="34" height="34" rx="9" fill="${c.primary}" stroke="${c.ink}" stroke-width="2.5"/>` +
        `<path d="M12.5 30V15.5l7.5 9 7.5-9V30" fill="none" stroke="${c.accent}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>`,
    },
    // B "peças": círculo, quadrado e uma bolinha, como peças soltas sobre a mesa.
    b: {
      name: "Peças",
      body: (c) =>
        `<rect x="21" y="21" width="22" height="22" rx="5" fill="${c.secondary}" stroke="${c.ink}" stroke-width="2.5"/>` +
        `<circle cx="18" cy="19" r="12" fill="${c.primary}" stroke="${c.ink}" stroke-width="2.5"/>` +
        `<circle cx="37" cy="10" r="5" fill="${c.accent}" stroke="${c.ink}" stroke-width="2.5"/>`,
    },
  },
};

/** Cores do site (tokens CSS), para o símbolo embutido na página. */
export const CSS_COLORS = {
  ink: "var(--color-text)",
  primary: "var(--color-primary)",
  accent: "var(--color-accent)",
  secondary: "var(--color-secondary)",
};

/** Cores literais de cada marca, para os arquivos soltos (favicon, logotipo). */
export const FILE_COLORS = {
  tech: { ink: "#1c1b1a", primary: "#0b6e75", accent: "#f26b1d", secondary: "#7fe0d0" },
  games: { ink: "#1b1533", primary: "#c8174f", accent: "#ffc72c", secondary: "#2442d6" },
};

export function symbolSvg(brand, variant, colors, { size, title } = {}) {
  const s = SYMBOLS[brand][variant];
  const dims = size ? ` width="${size}" height="${size}"` : "";
  const label = title ? `<title>${title}</title>` : "";
  const a11y = title ? ' role="img"' : ' aria-hidden="true" focusable="false"';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"${dims}${a11y}>${label}${s.body(colors)}</svg>`;
}

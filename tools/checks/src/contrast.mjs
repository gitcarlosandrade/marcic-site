// Verificação de contraste (WCAG 2.2) calculada a partir dos tokens dos temas.
// Lê `sites/<site>/src/styles/theme.css`, extrai as variáveis `--color-*` e confere os pares
// exigidos. Texto precisa de 4,5:1 e elementos de interface de 3:1 (NFR-001, AC-045).

/** Tokens de cor que todo tema precisa declarar (design system §3.1, revisão 2). */
export const REQUIRED_COLOR_TOKENS = [
  "bg", "surface", "surface-sunken", "text", "text-muted", "border", "border-strong", "brand",
  "primary", "primary-hover", "on-primary", "accent", "accent-hover", "on-accent",
  "band", "on-band", "on-band-muted", "on-band-subtle", "band-accent",
  "success", "warning", "error", "info", "focus",
];

/** Tokens exigidos só em um site. */
export const EXTRA_REQUIRED_TOKENS = { tech: ["primary-edge"], games: ["bg-glow", "primary-edge"] };

/** Pares comuns aos dois sites: [primeiro plano, fundo, mínimo, descrição]. */
const COMMON_PAIRS = [
  ["text", "bg", 4.5, "texto sobre o fundo"],
  ["text", "surface", 4.5, "texto sobre a superfície"],
  ["text", "surface-sunken", 4.5, "texto sobre a superfície rebaixada"],
  ["text-muted", "bg", 4.5, "texto suave sobre o fundo"],
  ["text-muted", "surface", 4.5, "texto suave sobre a superfície"],
  ["text-muted", "surface-sunken", 4.5, "texto suave sobre a superfície rebaixada"],
  ["brand", "bg", 4.5, "link e ênfase (cor da marca) sobre o fundo"],
  ["brand", "surface", 4.5, "link e ênfase (cor da marca) sobre a superfície"],
  ["on-primary", "primary", 4.5, "texto do botão principal"],
  ["on-primary", "primary-hover", 4.5, "texto do botão principal em hover"],
  ["on-accent", "accent", 4.5, "texto sobre a cor de apoio"],
  ["on-accent", "accent-hover", 4.5, "texto sobre a cor de apoio em hover"],
  ["on-band", "band", 4.5, "texto sobre a faixa"],
  ["on-band-muted", "band", 4.5, "texto secundário sobre a faixa"],
  ["on-band-subtle", "band", 4.5, "rótulo e contorno sobre a faixa"],
  ["band-accent", "band", 4.5, "destaque sobre a faixa"],
  ["border-strong", "bg", 3, "limite de campos e controles sobre o fundo (interface)"],
  ["border-strong", "surface", 3, "limite de campos e controles sobre a superfície (interface)"],
  ["success", "bg", 4.5, "estado de sucesso"],
  ["warning", "bg", 4.5, "estado de aviso"],
  ["error", "bg", 4.5, "estado de erro"],
  ["info", "bg", 4.5, "estado de informação"],
  ["focus", "bg", 3, "anel de foco sobre o fundo (interface)"],
  ["focus", "surface", 3, "anel de foco sobre a superfície (interface)"],
];

/** Pares próprios de cada site. */
export const SITE_PAIRS = {
  tech: [
    ...COMMON_PAIRS,
    ["brand", "surface-sunken", 4.5, "marca sobre a superfície rebaixada"],
    ["primary-edge", "bg", 3, "borda do botão principal sobre o fundo"],
    ["primary-edge", "surface", 3, "borda do botão principal sobre a superfície"],
  ],
  games: [
    ...COMMON_PAIRS,
    ["text", "bg-glow", 4.5, "texto sobre o brilho do palco"],
    ["text-muted", "bg-glow", 4.5, "texto suave sobre o brilho do palco"],
    ["primary-edge", "bg", 3, "borda do botão principal sobre o fundo"],
    ["primary-edge", "surface", 3, "borda do botão principal sobre a superfície"],
    ["accent", "bg", 4.5, "ciano sobre o fundo"],
  ],
};

/** Combinações que NÃO podem ser texto nem limite único de controle: o quadro registra a razão (a regra de uso vale nos componentes). */
export const NEVER_TEXT = { tech: [["border", "bg"]], games: [["border", "bg"]] };

export function parseColorTokens(css) {
  const tokens = {};
  const re = /--color-([a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6})\s*;/g;
  for (const m of css.matchAll(re)) tokens[m[1]] = m[2].toLowerCase();
  return tokens;
}

function channel(v) {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function luminance(hex) {
  const n = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16));
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Retorna { missing, failures, results }; `ok` é verdadeiro só sem faltas nem falhas. */
export function checkTheme(css, site, pairs = SITE_PAIRS[site]) {
  const tokens = parseColorTokens(css);
  const missing = [...REQUIRED_COLOR_TOKENS, ...(EXTRA_REQUIRED_TOKENS[site] ?? [])].filter((t) => !(t in tokens));
  const results = [];
  const failures = [];
  for (const [fg, bg, min, label] of pairs) {
    if (!(fg in tokens) || !(bg in tokens)) continue;
    const ratio = contrastRatio(tokens[fg], tokens[bg]);
    const row = { fg, bg, min, label, ratio, pass: ratio >= min };
    results.push(row);
    if (!row.pass) failures.push(row);
  }
  for (const [fg, bg] of NEVER_TEXT[site] ?? []) {
    if (!(fg in tokens) || !(bg in tokens)) continue;
    const ratio = contrastRatio(tokens[fg], tokens[bg]);
    // Só documenta: se algum dia passar de 4,5, a regra "nunca texto" deixa de ser necessária.
    results.push({ fg, bg, min: 0, label: "NUNCA usar como texto (registro)", ratio, pass: true });
  }
  return { missing, failures, results, ok: missing.length === 0 && failures.length === 0 };
}

// Verificação de contraste (WCAG 2.2) calculada a partir dos tokens dos temas.
// Lê `sites/<site>/src/styles/theme.css`, extrai as variáveis `--color-*` e confere os pares
// exigidos. Texto precisa de 4,5:1 e elementos de interface de 3:1 (NFR-001, AC-045).

/** Tokens de cor que todo tema precisa declarar (design system §3). */
export const REQUIRED_COLOR_TOKENS = [
  "bg", "surface", "surface-sunken", "text", "text-muted", "border", "border-strong",
  "primary", "primary-hover", "on-primary", "accent", "accent-hover", "on-accent",
  "secondary", "on-secondary", "band", "on-band",
  "success", "warning", "error", "info", "focus",
];

/** Pares comuns aos dois sites: [primeiro plano, fundo, mínimo, descrição]. */
const COMMON_PAIRS = [
  ["text", "bg", 4.5, "texto sobre o fundo"],
  ["text", "surface", 4.5, "texto sobre a superfície"],
  ["text", "surface-sunken", 4.5, "texto sobre a superfície rebaixada"],
  ["text-muted", "bg", 4.5, "texto suave sobre o fundo"],
  ["text-muted", "surface-sunken", 4.5, "texto suave sobre a superfície rebaixada"],
  ["primary", "bg", 4.5, "link (cor da marca) sobre o fundo"],
  ["primary", "surface", 4.5, "link (cor da marca) sobre a superfície"],
  ["on-primary", "primary", 4.5, "texto do botão principal"],
  ["on-primary", "primary-hover", 4.5, "texto do botão principal em hover"],
  ["on-accent", "accent", 4.5, "texto do botão de destaque"],
  ["on-accent", "accent-hover", 4.5, "texto do botão de destaque em hover"],
  ["on-band", "band", 4.5, "texto sobre a faixa escura"],
  ["on-secondary", "secondary", 4.5, "texto sobre a cor secundária"],
  ["border-strong", "bg", 3, "limite de campos e controles sobre o fundo (interface)"],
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
    ["secondary", "band", 4.5, "menta sobre a faixa escura"],
    ["accent", "band", 3, "laranja sobre a faixa escura (detalhes de interface)"],
  ],
  games: [
    ...COMMON_PAIRS,
    ["secondary", "bg", 4.5, "azul de apoio sobre o fundo"],
    ["accent", "band", 3, "amarelo sobre a faixa escura (interface)"],
    ["text", "accent", 4.5, "texto sobre o amarelo"],
  ],
};

/** Combinações que NÃO podem ser texto: confirma que seguem abaixo de 4,5 (a regra de uso vale nos componentes). */
export const NEVER_TEXT = { tech: [["accent", "bg"]], games: [["accent", "bg"]] };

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
  const missing = REQUIRED_COLOR_TOKENS.filter((t) => !(t in tokens));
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

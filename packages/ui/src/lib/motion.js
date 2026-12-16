// Contas do movimento (design system §10), puras para testar fora do navegador.
// Só o que depende de números fica aqui; o DOM é com src/scripts/motion.js.
export const MOTION_KEY = "marcic-motion";

/** @param {number} n */
export const clamp01 = (n) => Math.min(1, Math.max(0, n));

/**
 * Progresso (0 a 1) de um bloco que se abre conforme sobe na tela: 0 quando o topo encosta na base da janela,
 * 1 depois de `span` da altura da janela.
 * @param {number} top `getBoundingClientRect().top`
 * @param {number} viewport `innerHeight`
 * @param {number} span fração da altura da janela em que o bloco termina de abrir
 */
export function openProgress(top, viewport, span) {
  if (!(viewport > 0) || !(span > 0)) return 1;
  return clamp01((viewport - top) / (viewport * span));
}

/** Fração da página já rolada (0 a 1), para a barra de progresso. */
export function scrolledRatio(scrollY, scrollHeight, viewport) {
  const room = scrollHeight - viewport;
  return room > 0 ? clamp01(scrollY / room) : 0;
}

/**
 * Posição do orbe entre os dois personagens, em arco. `t` vai de 0 a 1 em cada passe; `dir` 1 é do Pico ao chefe.
 * @param {number} t
 * @param {1 | -1} dir
 * @param {{x:number,y:number}} a ponto do Pico
 * @param {{x:number,y:number}} b ponto do chefe
 * @param {number} arc altura do arco em px
 */
export function orbPoint(t, dir, a, b, arc) {
  const u = dir > 0 ? t : 1 - t;
  return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u - 4 * arc * t * (1 - t) };
}

export const SPEED_MIN = 1;
export const SPEED_MAX = 3.2;
/** Velocidade depois de `dt` ms: volta devagar ao ritmo normal. */
export const decaySpeed = (speed, dt) => Math.max(SPEED_MIN, speed - dt * 0.00035);
/** Velocidade depois de um toque no orbe. */
export const boostSpeed = (speed) => Math.min(SPEED_MAX, speed + 0.5);
/** Avanço de `t` (0 a 1) em `dt` ms; um passe leva 2,3 s na velocidade normal. */
export const advance = (t, dt, speed) => t + dt / (2300 / speed);

/**
 * Divide um título em partes com e sem ênfase: `*assim*` vira ênfase. Asteriscos sem par ficam como texto.
 * @param {string} text
 * @returns {{ text: string, em: boolean }[]}
 */
export function parseEmphasis(text) {
  const parts = [];
  const re = /\*([^*]+)\*/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    if (m.index > last) parts.push({ text: text.slice(last, m.index), em: false });
    parts.push({ text: m[1], em: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), em: false });
  return parts.filter((p) => p.text.length > 0);
}

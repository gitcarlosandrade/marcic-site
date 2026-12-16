import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { contrastRatio, parseColorTokens, checkTheme, REQUIRED_COLOR_TOKENS } from "../src/contrast.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const theme = (site) => readFileSync(join(root, "sites", site, "src", "styles", "theme.css"), "utf8");

test("razão de contraste conhecida: preto sobre branco é 21:1", () => {
  assert.equal(Math.round(contrastRatio("#000000", "#ffffff") * 100) / 100, 21);
});

test("razão de contraste conhecida: laranja da Tech sobre o fundo é 2,87:1 (nunca texto)", () => {
  assert.equal(contrastRatio("#f26b1d", "#faf8f5").toFixed(2), "2.87");
});

test("o analisador lê tokens de cor e ignora o resto", () => {
  const t = parseColorTokens(":root { --color-bg: #FAF8F5; --radius-sm: 0.5rem; --color-text:#1c1b1a; }");
  assert.deepEqual(t, { bg: "#faf8f5", text: "#1c1b1a" });
});

for (const site of ["tech", "games"]) {
  test(`${site}: o tema declara todos os tokens de cor exigidos e todos os pares passam`, () => {
    const r = checkTheme(theme(site), site);
    assert.deepEqual(r.missing, []);
    assert.deepEqual(r.failures.map((f) => `${f.fg}/${f.bg} ${f.ratio.toFixed(2)}`), []);
    assert.equal(r.ok, true);
  });
}

test("caso que falha de propósito: texto claro sobre fundo claro reprova", () => {
  const ruim = REQUIRED_COLOR_TOKENS.map((t) => `--color-${t}: #f0f0f0;`).join("\n");
  const r = checkTheme(`:root { ${ruim} }`, "tech");
  assert.equal(r.ok, false);
  assert.ok(r.failures.length > 10);
});

test("caso que falha de propósito: token ausente é apontado", () => {
  const css = theme("tech").replace(/--color-focus:[^;]+;/, "");
  const r = checkTheme(css, "tech");
  assert.equal(r.ok, false);
  assert.deepEqual(r.missing, ["focus"]);
});

test("os dois temas têm identidade própria: a cor da marca é diferente (AC-044, base)", () => {
  const a = parseColorTokens(theme("tech")).primary;
  const b = parseColorTokens(theme("games")).primary;
  assert.notEqual(a, b);
});

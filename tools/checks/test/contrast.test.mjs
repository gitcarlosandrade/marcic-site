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

test("razão de contraste conhecida: a linha decorativa da Tech sobre o papel é 1,33:1 (nunca limite único)", () => {
  assert.equal(contrastRatio("#d8d1bf", "#f3efe6").toFixed(2), "1.33");
});

test("razão de contraste conhecida: branco sobre o fundo do palco da Games é 18,80:1", () => {
  assert.equal(contrastRatio("#ffffff", "#120a33").toFixed(2), "18.80");
});

test("a Games exige o token do brilho do palco; a Tech não", () => {
  const css = theme("games").replace(/--color-bg-glow:[^;]+;/, "");
  assert.deepEqual(checkTheme(css, "games").missing, ["bg-glow"]);
  assert.deepEqual(checkTheme(theme("tech"), "tech").missing, []);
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
  const css = theme("games").replace(/--color-focus:[^;]+;/, "");
  const r = checkTheme(css, "games");
  assert.equal(r.ok, false);
  assert.deepEqual(r.missing, ["focus"]);
});

test("ambos os sites exigem --color-primary-edge e verificam o contraste >= 3:1", () => {
  const missingTech = theme("tech").replace(/--color-primary-edge:[^;]+;/, "");
  assert.deepEqual(checkTheme(missingTech, "tech").missing, ["primary-edge"]);
  const badTech = `${theme("tech")}\n:root { --color-primary-edge: #f6f2ea; }`;
  const r = checkTheme(badTech, "tech");
  assert.equal(r.ok, false);
  assert.ok(r.failures.some((f) => f.fg === "primary-edge"));
});

test("os dois temas têm identidade própria: a cor da marca é diferente (AC-044, base)", () => {
  const a = parseColorTokens(theme("tech")).primary;
  const b = parseColorTokens(theme("games")).primary;
  assert.notEqual(a, b);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { advance, boostSpeed, clamp01, decaySpeed, openProgress, orbPoint, parseEmphasis, scrolledRatio, SPEED_MAX } from "../src/lib/motion.js";

test("openProgress: 0 quando o bloco ainda está abaixo, 1 depois do trecho, linear no meio", () => {
  assert.equal(openProgress(900, 900, 0.8), 0);
  assert.equal(openProgress(1200, 900, 0.8), 0);
  assert.equal(openProgress(900 - 360, 900, 0.8), 0.5);
  assert.equal(openProgress(-500, 900, 0.8), 1);
});

test("openProgress: janela ou trecho inválidos deixam o bloco aberto (sem esconder conteúdo)", () => {
  assert.equal(openProgress(100, 0, 0.8), 1);
  assert.equal(openProgress(100, 900, 0), 1);
});

test("scrolledRatio: página curta dá 0 e o fim da página dá 1", () => {
  assert.equal(scrolledRatio(0, 800, 900), 0);
  assert.equal(scrolledRatio(1100, 2000, 900), 1);
  assert.equal(scrolledRatio(550, 2000, 900), 0.5);
});

test("orbPoint: sai do Pico, chega ao chefe e volta; o arco sobe no meio", () => {
  const a = { x: 0, y: 100 }, b = { x: 400, y: 100 };
  assert.deepEqual(orbPoint(0, 1, a, b, 50), a);
  assert.deepEqual(orbPoint(1, 1, a, b, 50), b);
  assert.deepEqual(orbPoint(0, -1, a, b, 50), b);
  assert.deepEqual(orbPoint(1, -1, a, b, 50), a);
  assert.deepEqual(orbPoint(0.5, 1, a, b, 50), { x: 200, y: 50 });
});

test("velocidade: o toque acelera até o teto e o tempo devolve ao normal", () => {
  let s = 1;
  for (let i = 0; i < 20; i++) s = boostSpeed(s);
  assert.equal(s, SPEED_MAX);
  assert.equal(decaySpeed(1, 1000), 1);
  assert.ok(decaySpeed(3, 1000) < 3);
});

test("advance: um passe leva 2,3 s na velocidade normal e metade com o dobro", () => {
  assert.equal(advance(0, 2300, 1), 1);
  assert.equal(advance(0, 1150, 2), 1);
});

test("clamp01 limita os extremos", () => {
  assert.equal(clamp01(-3), 0);
  assert.equal(clamp01(4), 1);
});

test("parseEmphasis: *ênfase* vira parte marcada; texto sem marca fica inteiro; asterisco solto é texto", () => {
  assert.deepEqual(parseEmphasis("Você cuida. *A gente cuida.*"), [{ text: "Você cuida. ", em: false }, { text: "A gente cuida.", em: true }]);
  assert.deepEqual(parseEmphasis("Sem marca"), [{ text: "Sem marca", em: false }]);
  assert.deepEqual(parseEmphasis("5 * 3 = 15"), [{ text: "5 * 3 = 15", em: false }]);
  assert.deepEqual(parseEmphasis(""), []);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { suggestFor } from "../src/lib/suggest.js";

test("navegador em espanhol, primeira visita, página em português: sugere es (AC-006)", () => {
  assert.equal(suggestFor(["es-MX", "es"], "pt-BR", null), "es");
});
test("navegador em inglês: sugere en", () => {
  assert.equal(suggestFor(["en-US", "en"], "pt-BR", null), "en");
});
test("a primeira preferência manda: pt antes de en não sugere nada", () => {
  assert.equal(suggestFor(["pt-BR", "en"], "pt-BR", null), null);
});
test("escolha anterior prevalece sobre o idioma do navegador (AC-007)", () => {
  assert.equal(suggestFor(["es"], "pt-BR", "pt-BR"), null);
  assert.equal(suggestFor(["en"], "pt-BR", "es"), null);
});
test("robô sem idiomas não recebe sugestão nem redirecionamento (AC-008)", () => {
  assert.equal(suggestFor(undefined, "pt-BR", null), null);
  assert.equal(suggestFor([], "pt-BR", null), null);
});
test("só sugere a partir da página em português", () => {
  assert.equal(suggestFor(["es"], "en", null), null);
  assert.equal(suggestFor(["es"], "es", null), null);
});
test("idioma não oferecido (fr, de) é ignorado; segue para o próximo", () => {
  assert.equal(suggestFor(["fr-FR", "es"], "pt-BR", null), "es");
  assert.equal(suggestFor(["fr-FR", "de"], "pt-BR", null), null);
});
test("etiqueta em maiúsculas e entrada estranha não quebram", () => {
  assert.equal(suggestFor(["EN-gb"], "pt-BR", null), "en");
  assert.equal(suggestFor(["", "es"], "pt-BR", null), "es");
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { whatsappDisplay, whatsappLink } from "../src/lib/whatsapp.ts";
import type { SiteConfig } from "../src/config.ts";

const tech = { name: "Marcic Tech", whatsapp: "5511974344993" } as SiteConfig;
const games = { name: "Marcic Games", whatsapp: "5511974344993" } as SiteConfig;

function textOf(url: string): string {
  const u = new URL(url);
  assert.equal(u.origin + u.pathname, "https://wa.me/5511974344993");
  return u.searchParams.get("text") ?? "";
}

test("mensagem genérica nos três idiomas, com o nome da marca (aprovada pelo proprietário)", () => {
  assert.equal(textOf(whatsappLink(tech, "pt-BR")), "Olá! Vim pelo site da Marcic Tech e gostaria de conversar sobre um projeto.");
  assert.equal(textOf(whatsappLink(tech, "en")), "Hi! I found Marcic Tech's website and would like to talk about a project.");
  assert.equal(textOf(whatsappLink(tech, "es")), "¡Hola! Llegué por el sitio de Marcic Tech y me gustaría conversar sobre un proyecto.");
  assert.match(textOf(whatsappLink(games, "pt-BR")), /Marcic Games/);
});

test("mensagem por serviço: saudação + assunto do conteúdo", () => {
  assert.equal(textOf(whatsappLink(tech, "pt-BR", "Quero conversar sobre um site")), "Olá! Vim pelo site da Marcic Tech. Quero conversar sobre um site");
  assert.equal(textOf(whatsappLink(tech, "es", "Quiero hablar sobre un sitio web")), "¡Hola! Llegué por el sitio de Marcic Tech. Quiero hablar sobre un sitio web");
});

test("o texto vai codificado na URL (sem caracteres soltos) e não há dado pessoal", () => {
  const url = whatsappLink(tech, "pt-BR", "Quero conversar sobre um site");
  assert.doesNotMatch(url.split("?")[1] ?? "", /[ "<>]/);
  assert.doesNotMatch(url, /@/);
});

test("número exibido: celular brasileiro formatado; outro formato só ganha o +", () => {
  assert.equal(whatsappDisplay("5511974344993"), "+55 11 97434-4993");
  assert.equal(whatsappDisplay("12025550123"), "+12025550123");
});

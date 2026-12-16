import { test } from "node:test";
import assert from "node:assert/strict";
import { alternatesFor, localizedPath, pickWithFallback, LANGS } from "../src/i18n/lang.ts";
import { ui } from "../src/i18n/ui.ts";
import { footerModel } from "../src/lib/footer.ts";
import { contentId, draftIds, keyPaths, parityGaps, requireEntry } from "../src/lib/content.ts";
import type { SiteConfig } from "../src/config.ts";

test("caminhos localizados: pt-BR na raiz, en e es com prefixo", () => {
  assert.equal(localizedPath("pt-BR", "/"), "/");
  assert.equal(localizedPath("en", "/"), "/en/");
  assert.equal(localizedPath("es", "/picoorb/"), "/es/picoorb/");
  assert.equal(localizedPath("en", "/#contato"), "/en/#contato");
  assert.equal(localizedPath("pt-BR", "/#contato"), "/#contato");
});

test("caminho sem barra inicial é erro, não link quebrado", () => {
  assert.throws(() => localizedPath("en", "picoorb/"), /começar com/);
});

test("alternatesFor devolve os três idiomas da mesma página", () => {
  assert.deepEqual(alternatesFor("/picoorb/"), { "pt-BR": "/picoorb/", en: "/en/picoorb/", es: "/es/picoorb/" });
});

test("retorno ao pt-BR devolve o idioma real do trecho (AC-003)", () => {
  assert.deepEqual(pickWithFallback({ "pt-BR": "Olá", en: "Hello" }, "es"), { value: "Olá", lang: "pt-BR" });
  assert.deepEqual(pickWithFallback({ "pt-BR": "Olá", en: "Hello" }, "en"), { value: "Hello", lang: "en" });
});

test("sem pt-BR não há retorno possível: erro explícito", () => {
  assert.throws(() => pickWithFallback({ en: "Hello" }, "es"), /pt-BR/);
});

test("o dicionário de interface tem exatamente as mesmas chaves nos três idiomas (AC-002)", () => {
  const base = Object.keys(ui["pt-BR"]).sort();
  for (const l of LANGS) {
    assert.deepEqual(Object.keys(ui[l]).sort(), base, l);
    for (const v of Object.values(ui[l])) assert.ok(v.trim().length > 0);
  }
});

const base: SiteConfig = { id: "tech", name: "X", origin: "https://x.test", email: "a@x.test", nav: [], copyrightYear: 2026, legalOwner: "X" };

test("rodapé sem CNPJ nem redes: nada aparece (AC-011, AC-012)", () => {
  const m = footerModel(base);
  assert.equal(m.registry, undefined);
  assert.deepEqual(m.social, []);
  assert.equal(m.legal, "© 2026 X");
});

test("rodapé mostra CNPJ e razão social só quando existem", () => {
  assert.equal(footerModel({ ...base, cnpj: "00.000.000/0001-00" }).registry, "CNPJ 00.000.000/0001-00");
  assert.equal(footerModel({ ...base, razaoSocial: "X Ltda", cnpj: "1" }).registry, "X Ltda · CNPJ 1");
  assert.equal(footerModel({ ...base, razaoSocial: "  ", cnpj: " " }).registry, undefined);
});

test("rede social com URL vazia não vira link (AC-013)", () => {
  const m = footerModel({ ...base, social: [{ label: "A", url: "" }, { label: "B", url: "https://b.test/x" }] });
  assert.deepEqual(m.social, [{ label: "B", url: "https://b.test/x" }]);
});

test("conteúdo: caminhos de chaves e lacunas entre idiomas", () => {
  assert.deepEqual(keyPaths({ a: 1, b: { c: 2, d: [1] } }).sort(), ["a", "b.c", "b.d.0"]);
  assert.deepEqual(parityGaps({ "pt-BR": { l: [1, 2] }, en: { l: [1] }, es: { l: [1, 2] } }), { en: ["l.1"] }, "lista com tamanho diferente diverge");
  const full = { t: "x", hero: { title: "x", lead: "y" } };
  assert.deepEqual(parityGaps({ "pt-BR": full, en: full, es: full }), {});
  assert.deepEqual(parityGaps({ "pt-BR": full, en: { t: "x", hero: { title: "x" } }, es: full }), { en: ["hero.lead"] });
});

test("rascunhos são listados para bloquear a publicação (AC-014 base)", () => {
  assert.deepEqual(draftIds([{ id: "es/home", status: "draft" }, { id: "en/home", status: "approved" }]), ["es/home"]);
  assert.deepEqual(draftIds([{ id: "en/home", status: "approved" }]), []);
});

test("entrada ausente derruba o build com mensagem clara", () => {
  assert.throws(() => requireEntry(undefined, "es/home"), /es\/home/);
  assert.equal(requireEntry("ok", "x"), "ok");
});

test("identificador de conteúdo usa minúsculas, como o carregador do Astro", () => {
  assert.equal(contentId("pt-BR", "home"), "pt-br/home");
  assert.equal(contentId("en", "home"), "en/home");
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { plan, run } from "../checks.mjs";

const reply = (status, body = "", headers = {}) => ({ status, headers: { get: (k) => headers[k.toLowerCase()] ?? null }, text: async () => body });

test("o plano de cada site cobre páginas, 404, app-ads e HTTP→HTTPS", () => {
  const kinds = (s) => new Set(plan(s).map((c) => c.kind));
  for (const s of ["tech", "games"]) assert.deepEqual([...kinds(s)].sort(), ["app-ads", "http-redirect", "page"]);
  assert.ok(plan("games").some((c) => c.url === "https://games.marcic.tech/picoorb/privacy/"));
  assert.ok(plan("games").some((c) => c.url === "https://games.marcic.tech/lanternas/privacy/"));
  assert.ok(plan("tech").some((c) => c.url === "https://marcic.tech/picoorb/support/"));
});
test("tudo certo: sem falhas", async () => {
  const f = async (url, opts) => url.startsWith("http://") ? reply(301, "", { location: url.replace("http://", "https://") }) : url.endsWith("app-ads.txt") ? reply(200, "ADS") : reply(url.includes("nao-existe") ? 404 : 200);
  assert.deepEqual(await run(plan("tech"), "ADS", f), []);
});
test("falha de propósito: página fora do ar, app-ads diferente e HTTP sem redirecionar", async () => {
  const f = async (url) => url.startsWith("http://") ? reply(200) : url.endsWith("app-ads.txt") ? reply(200, "OUTRO") : reply(url.includes("nao-existe") ? 404 : url.endsWith("/picoorb/") ? 500 : 200);
  const out = (await run(plan("tech"), "ADS", f)).join("\n");
  assert.match(out, /picoorb\/: esperado 200, veio 500/);
  assert.match(out, /app-ads.txt: conteúdo diferente/);
  assert.match(out, /esperado redirecionar/);
});
test("falha de rede vira falha registrada, não exceção", async () => {
  const f = async () => { throw new Error("sem DNS"); };
  const out = await run(plan("games"), "ADS", f);
  assert.equal(out.length, plan("games").length);
  assert.match(out[0], /sem DNS/);
});

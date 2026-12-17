import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { assembleTech } from "../assemble-tech.mjs";

const put = (dir, rel, text) => { const f = join(dir, rel); mkdirSync(join(f, ".."), { recursive: true }); writeFileSync(f, text); };
const fixture = (techSource) => {
  const root = mkdtempSync(join(tmpdir(), "assemble-"));
  put(root, "shared/release-mode.json", JSON.stringify({ mode: "evaluation", until: "2027-01-03", ...(techSource ? { techSource } : {}) }));
  put(root, "legacy/index.html", "LEGADO");
  put(root, "legacy/picoorb/index.html", "PICOORB ANTIGO");
  put(root, "legacy/picoorb/privacy/index.html", "PRIVACIDADE ANTIGA");
  put(root, "legacy/assets/site.css", "css antigo");
  put(root, "sites/tech/dist/index.html", "NOVO TECH");
  return root;
};

test("sem techSource ou com 'legacy': publica o site atual, byte a byte", () => {
  for (const mode of [undefined, "legacy"]) {
    const root = fixture(mode); const out = join(root, "out");
    assert.equal(assembleTech(root, out).source, "legacy");
    assert.equal(readFileSync(join(out, "index.html"), "utf8"), "LEGADO");
    assert.equal(existsSync(join(out, "picoorb", "privacy", "index.html")), true);
  }
});
test("'site': home nova, mas /picoorb/ e o CSS antigo continuam como estavam", () => {
  const root = fixture("site"); const out = join(root, "out");
  assembleTech(root, out);
  assert.equal(readFileSync(join(out, "index.html"), "utf8"), "NOVO TECH");
  assert.equal(readFileSync(join(out, "picoorb", "index.html"), "utf8"), "PICOORB ANTIGO");
  assert.equal(readFileSync(join(out, "picoorb", "privacy", "index.html"), "utf8"), "PRIVACIDADE ANTIGA");
  assert.equal(readFileSync(join(out, "assets", "site.css"), "utf8"), "css antigo");
});
test("falha de propósito: novo Tech que gera /picoorb/ sozinho entra em conflito", () => {
  const root = fixture("site"); put(root, "sites/tech/dist/picoorb/index.html", "x");
  assert.throws(() => assembleTech(root, join(root, "out")), /conflito/);
});
test("falha de propósito: techSource desconhecido e build ausente são recusados", () => {
  assert.throws(() => assembleTech(fixture("outro"), join(tmpdir(), "x1")), /inválido/);
  const root = fixture("site"); rmSync2(join(root, "sites/tech/dist/index.html"));
  assert.throws(() => assembleTech(root, join(root, "out")), /build antes/);
});
import { rmSync } from "node:fs";
function rmSync2(p) { rmSync(p); }

test("com redirects.json: /picoorb/* viram páginas de compatibilidade sem conteúdo do jogo", () => {
  const root = fixture("site");
  put(root, "shared/redirects.json", JSON.stringify([{ from: "/picoorb/", to: "https://games.marcic.tech/picoorb/" }, { from: "/picoorb/privacy/", to: "https://games.marcic.tech/picoorb/privacy/" }]));
  const out = join(root, "out"); assembleTech(root, out);
  const page = readFileSync(join(out, "picoorb", "privacy", "index.html"), "utf8");
  assert.match(page, /rel="canonical" href="https:\/\/games\.marcic\.tech\/picoorb\/privacy\/"/);
  assert.match(page, /<noscript><meta http-equiv="refresh" content="0;url=https:\/\/games\.marcic\.tech\/picoorb\/privacy\/">/);
  assert.match(page, /<a href="https:\/\/games\.marcic\.tech\/picoorb\/privacy\/">/);
  assert.doesNotMatch(page, /ANTIGA/);
  assert.equal(existsSync(join(out, "picoorb", "support", "index.html")), false);
  assert.match(readFileSync(join(out, "assets", "compat.js"), "utf8"), /\(pt\|en\|es\)/);
  assert.equal(readFileSync(join(out, "assets", "site.css"), "utf8"), "css antigo");
});

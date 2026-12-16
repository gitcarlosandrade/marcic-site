import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, existsSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pruneOrphanScripts } from "../src/integrations/prune-orphans.mjs";

test("remove só os .js que nenhuma página alcança, mantendo os importados por outro .js", () => {
  const dist = mkdtempSync(join(tmpdir(), "prune-"));
  mkdirSync(join(dist, "_astro"));
  writeFileSync(join(dist, "index.html"), '<html><script type="module" src="/_astro/a.js"></script></html>');
  writeFileSync(join(dist, "_astro", "a.js"), 'import"./chunk.js";console.log(1)');
  writeFileSync(join(dist, "_astro", "chunk.js"), "export const x=1");
  writeFileSync(join(dist, "_astro", "orfao.js"), 'const m="marcic-ga"');
  writeFileSync(join(dist, "fora.js"), "fica: não está em _astro");
  assert.deepEqual(pruneOrphanScripts(dist), ["_astro/orfao.js"]);
  assert.ok(existsSync(join(dist, "_astro", "a.js")) && existsSync(join(dist, "_astro", "chunk.js")) && existsSync(join(dist, "fora.js")));
  assert.equal(existsSync(join(dist, "_astro", "orfao.js")), false);
});

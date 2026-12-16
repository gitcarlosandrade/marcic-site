// Roda o Lighthouse CI nos dois sites com os orçamentos de lighthouserc.<site>.json.
// No modo de avaliação (shared/release-mode.json) as páginas saem com noindex de propósito; então a auditoria
// `is-crawlable` é ignorada, e só nela. Fora do modo de avaliação nada é ignorado.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readReleaseMode } from "./checks/files.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const release = readReleaseMode(root);
const tmp = mkdtempSync(join(tmpdir(), "lhci-"));

for (const site of ["tech", "games"]) {
  const config = JSON.parse(readFileSync(join(root, `lighthouserc.${site}.json`), "utf8"));
  if (release.evaluation) {
    config.ci.collect.settings = { ...config.ci.collect.settings, skipAudits: ["is-crawlable"] };
    console.log(`[${site}] modo de avaliação: auditoria is-crawlable ignorada (noindex é intencional)`);
  }
  const file = join(tmp, `lighthouserc.${site}.json`);
  writeFileSync(file, JSON.stringify(config));
  const r = spawnSync("npx", ["lhci", "autorun", `--config=${file}`], { cwd: root, stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

// Uso: node run.mjs [tech|games|all]   (padrão: all)
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { plan, run } from "./checks.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const which = process.argv[2] ?? "all";
const sites = which === "all" ? ["tech", "games"] : [which];
const expected = readFileSync(join(root, "shared", "app-ads.txt"), "utf8");

let bad = 0;
for (const site of sites) {
  const checks = plan(site);
  const failures = await run(checks, expected);
  console.log(`${failures.length ? "FALHA" : " ok  "} ${site}: ${checks.length - failures.length}/${checks.length}`);
  for (const f of failures) console.log(`        · ${f}`);
  bad += failures.length;
}
process.exit(bad ? 1 : 0);

// Ponto de entrada de `npm run verify`: executa as verificações próprias, uma por arquivo.
// Cada verificação devolve { name, ok, details }; o processo sai com código 1 se alguma falhar.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { checkTheme } from "./contrast.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
let failed = false;

for (const site of ["tech", "games"]) {
  const css = readFileSync(join(root, "sites", site, "src", "styles", "theme.css"), "utf8");
  const { missing, failures, results, ok } = checkTheme(css, site);
  console.log(`\n[contraste] ${site}: ${results.length} pares avaliados`);
  for (const r of results) {
    const tag = r.min === 0 ? "info" : r.pass ? " ok " : "FALHA";
    console.log(`  ${tag}  ${r.ratio.toFixed(2).padStart(5)}:1  (mín. ${r.min || "-"})  ${r.fg} sobre ${r.bg}: ${r.label}`);
  }
  if (missing.length) console.log(`  FALTAM tokens de cor: ${missing.join(", ")}`);
  if (!ok) {
    failed = true;
    console.log(`  => ${site}: ${failures.length} par(es) abaixo do mínimo, ${missing.length} token(s) ausente(s)`);
  }
}

if (failed) {
  console.error("\nVerificação de contraste FALHOU.");
  process.exit(1);
}
console.log("\nVerificação de contraste passou.");

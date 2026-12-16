// Gera os arquivos soltos de símbolo a partir de packages/ui/src/brand/symbols.mjs:
//  - docs/design/symbols/<marca>-<variante>.svg (fonte para a escolha do proprietário)
//  - sites/<marca>/public/favicon.svg (variante em uso, definida em USED)
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { FILE_COLORS, SYMBOLS, symbolSvg } from "../../packages/ui/src/brand/symbols.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const USED = { tech: "a", games: "a" };

mkdirSync(join(root, "docs", "design", "symbols"), { recursive: true });
for (const brand of Object.keys(SYMBOLS)) {
  for (const variant of Object.keys(SYMBOLS[brand])) {
    const svg = symbolSvg(brand, variant, FILE_COLORS[brand], { size: 256, title: `${brand} ${SYMBOLS[brand][variant].name}` });
    writeFileSync(join(root, "docs", "design", "symbols", `${brand}-${variant}.svg`), svg + "\n");
  }
  mkdirSync(join(root, "sites", brand, "public"), { recursive: true });
  writeFileSync(join(root, "sites", brand, "public", "favicon.svg"), symbolSvg(brand, USED[brand], FILE_COLORS[brand]) + "\n");
}
console.log("símbolos gerados");

// Monta a pasta que vai ao ar em marcic.tech (ADR-0003, ADR-0006).
//  - techSource "legacy": o site atual, byte a byte (cutover neutro). É o estado enquanto o novo Tech está em avaliação.
//  - techSource "site":   o novo site da Marcic Tech; as páginas antigas de /picoorb/ continuam sendo servidas
//                         como estão (de legacy/) até a Marcic Games estar no ar e os redirecionamentos entrarem.
// Uso: node assemble-tech.mjs <pasta de saída>
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { COMPAT_JS, compatPage } from "./compat.mjs";

/** Páginas e arquivos do site antigo que o novo Tech ainda não substitui (e que apps publicados usam). */
export const KEEP_FROM_LEGACY = ["picoorb", "assets/site.css"];

export function assembleTech(root, out) {
  const release = JSON.parse(readFileSync(join(root, "shared", "release-mode.json"), "utf8"));
  const source = release.techSource ?? "legacy";
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  if (source === "legacy") {
    cpSync(join(root, "legacy"), out, { recursive: true });
    return { source };
  }
  if (source !== "site") throw new Error(`techSource inválido: ${source}`);
  const dist = join(root, "sites", "tech", "dist");
  if (!existsSync(join(dist, "index.html"))) throw new Error("sites/tech/dist não existe: rode o build antes");
  cpSync(dist, out, { recursive: true });
  const redirectsFile = join(root, "shared", "redirects.json");
  const redirects = existsSync(redirectsFile) ? JSON.parse(readFileSync(redirectsFile, "utf8")) : null;
  // Com redirects.json (T-70) as páginas de /picoorb/* viram páginas de compatibilidade; sem ele, seguem como estavam.
  for (const rel of redirects ? KEEP_FROM_LEGACY.filter((r) => r !== "picoorb") : KEEP_FROM_LEGACY) {
    const from = join(root, "legacy", rel);
    if (!existsSync(from)) throw new Error(`legacy/${rel} não existe`);
    if (existsSync(join(out, rel))) throw new Error(`conflito: o novo Tech já gera ${rel}`);
    mkdirSync(dirname(join(out, rel)), { recursive: true });
    cpSync(from, join(out, rel), { recursive: true });
  }
  if (redirects) {
    for (const { from, to } of redirects) {
      const dest = join(out, from, "index.html");
      if (existsSync(dest)) throw new Error(`conflito: o novo Tech já gera ${from}`);
      mkdirSync(dirname(dest), { recursive: true });
      writeFileSync(dest, compatPage(to));
    }
    mkdirSync(join(out, "assets"), { recursive: true });
    writeFileSync(join(out, "assets", "compat.js"), COMPAT_JS);
  }
  return { source };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
  const out = process.argv[2];
  if (!out) { console.error("Uso: node assemble-tech.mjs <pasta de saída>"); process.exit(2); }
  console.log(`marcic.tech: fonte "${assembleTech(root, out).source}" -> ${out}`);
}

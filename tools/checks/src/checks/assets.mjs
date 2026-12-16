// Peso das imagens (NFR-005, ADR-0004): ≤ 200 KB cada e ≤ 12 MB no total, em cada site.
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { walk } from "../fs.mjs";
import { ok, fail } from "../result.mjs";

export const MAX_IMAGE_BYTES = 200 * 1024;
export const MAX_TOTAL_BYTES = 12 * 1024 * 1024;
const IMAGE = /\.(avif|webp|png|jpe?g|gif|svg|ico)$/i;

export function checkImageBudget(label, entries, maxEach = MAX_IMAGE_BYTES, maxTotal = MAX_TOTAL_BYTES) {
  const name = `imagens (${label})`;
  const problems = [];
  let total = 0;
  for (const { path, bytes } of entries) {
    total += bytes;
    if (bytes > maxEach) problems.push(`${path}: ${Math.round(bytes / 1024)} KB, acima de ${Math.round(maxEach / 1024)} KB`);
  }
  if (total > maxTotal) problems.push(`total ${(total / 1048576).toFixed(1)} MB, acima de ${(maxTotal / 1048576).toFixed(0)} MB`);
  return problems.length ? fail(name, problems, [`${entries.length} imagens`]) : ok(name, [`${entries.length} imagens, ${(total / 1024).toFixed(0)} KB no total`]);
}

export function imagesIn(dir) {
  return walk(dir).filter((f) => IMAGE.test(f)).map((f) => ({ path: f, bytes: statSync(join(dir, f)).size }));
}

/** Soma máxima dos personagens da primeira tela da página inicial da Games (NFR-005 rev. 3, R-02). */
export const MAX_HERO_BYTES = 150 * 1024;

/** `manifest` é o `manifest.json` dos personagens; `sizeOf(file)` devolve o tamanho real do arquivo ou null. */
export function checkHeroBudget(manifest, sizeOf, max = MAX_HERO_BYTES) {
  const name = "personagens do topo (games)";
  const problems = [];
  let total = 0;
  if (!Array.isArray(manifest?.hero) || manifest.hero.length === 0) return fail(name, ["manifest sem a lista `hero`"]);
  for (const file of manifest.hero) {
    const bytes = sizeOf(file);
    if (bytes == null) problems.push(`${file}: arquivo ausente`);
    else total += bytes;
  }
  if (total > max) problems.push(`soma ${Math.round(total / 1024)} KB, acima de ${Math.round(max / 1024)} KB`);
  return problems.length ? fail(name, problems) : ok(name, [`${manifest.hero.length} arquivos, ${(total / 1024).toFixed(0)} KB`]);
}

export function readHeroManifest(dir) {
  const f = join(dir, "img", "characters", "manifest.json");
  if (!existsSync(f)) return null;
  return { manifest: JSON.parse(readFileSync(f, "utf8")), sizeOf: (file) => { const p = join(dir, "img", "characters", file); return existsSync(p) ? statSync(p).size : null; } };
}

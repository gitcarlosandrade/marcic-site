// Peso das imagens (NFR-005, ADR-0004): ≤ 200 KB cada e ≤ 12 MB no total, em cada site.
import { statSync } from "node:fs";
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

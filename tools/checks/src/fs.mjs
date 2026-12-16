// Utilidades de arquivo compartilhadas pelas verificações.
import { readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, sep } from "node:path";

/** Todos os arquivos sob `dir`, com caminhos relativos usando "/". */
export function walk(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  const visit = (d) => {
    for (const name of readdirSync(d)) {
      const full = join(d, name);
      if (statSync(full).isDirectory()) visit(full);
      else out.push(relative(dir, full).split(sep).join("/"));
    }
  };
  visit(dir);
  return out.sort();
}

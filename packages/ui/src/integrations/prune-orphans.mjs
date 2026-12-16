// Remove do `dist` os arquivos .js que nenhuma página alcança. O Astro empacota os scripts de todos os componentes
// importados, mesmo os que não foram renderizados; sem medição configurada isso deixaria no ar um arquivo de
// medição inerte, com o endereço do Google dentro. Este passo garante: sem medição, nenhum arquivo de medição.
import { readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const walk = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

/** Arquivos .js alcançáveis a partir do HTML (`<script src>`) e dos `import` relativos entre eles. */
export function reachableScripts(distDir) {
  const files = walk(distDir);
  const reached = new Set();
  const queue = [];
  for (const html of files.filter((f) => f.endsWith(".html"))) {
    for (const m of readFileSync(html, "utf8").matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)=["']([^"']+\.js)["']/gi)) {
      queue.push(resolve(distDir, m[1].replace(/^\//, "")));
    }
  }
  while (queue.length > 0) {
    const file = queue.pop();
    if (reached.has(file)) continue;
    reached.add(file);
    let source;
    try { source = readFileSync(file, "utf8"); } catch { continue; }
    for (const m of source.matchAll(/(?:from|import)\s*["'](\.{1,2}\/[^"']+\.js)["']/g)) queue.push(resolve(dirname(file), m[1]));
  }
  return reached;
}

export function pruneOrphanScripts(distDir) {
  const reached = reachableScripts(distDir);
  const removed = [];
  for (const file of walk(distDir).filter((f) => f.endsWith(".js") && relative(distDir, f).startsWith("_astro"))) {
    if (!reached.has(file)) { rmSync(file); removed.push(relative(distDir, file)); }
  }
  return removed;
}

export default function pruneOrphans() {
  return {
    name: "prune-orphan-scripts",
    hooks: {
      "astro:build:done": ({ dir, logger }) => {
        const removed = pruneOrphanScripts(fileURLToPath(dir));
        if (removed.length > 0) logger.info(`scripts sem página removidos: ${removed.join(", ")}`);
      },
    },
  };
}

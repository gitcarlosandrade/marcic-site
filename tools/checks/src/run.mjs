// Ponto de entrada de `npm run verify`. Com `--publish`, rascunhos e verificações pendentes reprovam.
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { readFileSync } from "node:fs";
import { checkTheme } from "./contrast.mjs";
import { checkContent, loadSiteContent } from "./checks/content.mjs";
import { checkDist } from "./checks/dist.mjs";
import { checkImageBudget, imagesIn } from "./checks/assets.mjs";
import { checkAppAds, checkGamesPublishFiles, checkLegalLock, checkRedirects } from "./checks/files.mjs";
import { ok, fail } from "./result.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const publish = process.argv.includes("--publish");
const sites = { tech: "https://marcic.tech", games: "https://games.marcic.tech" };
const dist = (s) => join(root, "sites", s, "dist");

const results = [];
for (const site of Object.keys(sites)) {
  const css = readFileSync(join(root, "sites", site, "src", "styles", "theme.css"), "utf8");
  const t = checkTheme(css, site);
  results.push(t.ok ? ok(`contraste (${site})`, [`${t.results.length} pares`]) : fail(`contraste (${site})`, [...t.missing.map((m) => `falta token ${m}`), ...t.failures.map((f) => `${f.fg}/${f.bg} ${f.ratio.toFixed(2)}:1 < ${f.min}`)]));
  results.push(checkContent(site, loadSiteContent(join(root, "sites", site, "src", "content", "pages")), { publish }));
  results.push(checkDist(site, dist(site), sites[site]));
  results.push(checkImageBudget(site, imagesIn(dist(site))));
}
results.push(checkGamesPublishFiles(dist("games")));
results.push(checkAppAds(dist("tech"), dist("games")));
results.push(checkLegalLock(root));
results.push(checkRedirects(root));

let blocked = false;
for (const r of results) {
  const tag = { ok: " ok ", fail: "FALHA", pending: "pend." }[r.status];
  console.log(`[${tag}] ${r.name}${r.notes.length ? ` — ${r.notes.join("; ")}` : ""}`);
  for (const p of r.problems) console.log(`        · ${p}`);
  if (r.status === "fail" || (publish && r.status === "pending")) blocked = true;
}
const count = (s) => results.filter((r) => r.status === s).length;
console.log(`\n${count("ok")} ok, ${count("pending")} pendentes, ${count("fail")} com falha${publish ? " (modo de publicação: pendentes e rascunhos bloqueiam)" : ""}.`);
if (blocked) { console.error("Verificação FALHOU."); process.exit(1); }

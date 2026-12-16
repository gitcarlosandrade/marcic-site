// Ponto de entrada de `npm run verify`. Com `--publish`, rascunhos e verificações pendentes reprovam.
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { readFileSync } from "node:fs";
import { checkTheme } from "./contrast.mjs";
import { checkContent, loadSiteContent } from "./checks/content.mjs";
import { checkDist, isMeasured } from "./checks/dist.mjs";
import { checkExperience, serviceWordProblems } from "./checks/experience.mjs";
import { checkHeroBudget, checkImageBudget, checkPressBudget, checkVideoBudget, imagesIn, pressFilesIn, readHeroManifest, videosIn } from "./checks/assets.mjs";
import { checkAppAds, checkGamesPublishFiles, checkLegalLock, checkRedirects, readReleaseMode } from "./checks/files.mjs";
import { ok, fail } from "./result.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const publish = process.argv.includes("--publish");
const sites = { tech: "https://marcic.tech", games: "https://games.marcic.tech" };
const dist = (s) => join(root, "sites", s, "dist");

const release = readReleaseMode(root);
const results = [];
if (release.problems.length) results.push(fail("modo de publicação", release.problems));
else if (release.evaluation) results.push(ok("modo de publicação", [`AVALIAÇÃO até ${release.until}: rascunhos permitidos, noindex obrigatório`]));
for (const site of Object.keys(sites)) {
  const css = readFileSync(join(root, "sites", site, "src", "styles", "theme.css"), "utf8");
  const t = checkTheme(css, site);
  results.push(t.ok ? ok(`contraste (${site})`, [`${t.results.length} pares`]) : fail(`contraste (${site})`, [...t.missing.map((m) => `falta token ${m}`), ...t.failures.map((f) => `${f.fg}/${f.bg} ${f.ratio.toFixed(2)}:1 < ${f.min}`)]));
  const siteContent = loadSiteContent(join(root, "sites", site, "src", "content"));
  const wordProblems = serviceWordProblems(siteContent);
  results.push(wordProblems.length ? fail(`textos dos serviços (${site})`, wordProblems) : ok(`textos dos serviços (${site})`, ["até 60 palavras por serviço"]));
  const measured = isMeasured(dist(site));
  results.push(checkContent(site, siteContent, { publish, allowDrafts: release.evaluation, mustBeApproved: measured ? ["privacy/"] : [] }));
  results.push(checkDist(site, dist(site), sites[site], { noindex: release.evaluation }));
  results.push(checkImageBudget(site, imagesIn(dist(site))));
  results.push(checkPressBudget(site, pressFilesIn(dist(site))));
  results.push(checkVideoBudget(site, videosIn(dist(site))));
  results.push(checkExperience(site, dist(site)));
}
const hero = readHeroManifest(dist("games"));
results.push(hero ? checkHeroBudget(hero.manifest, hero.sizeOf) : fail("personagens do topo (games)", ["img/characters/manifest.json ausente (rode tools/media/characters.mjs)"]));
results.push(checkGamesPublishFiles(dist("games")));
results.push(checkAppAds(dist("tech"), dist("games")));
results.push(checkLegalLock(root));
// Decisão registrada: os redirecionamentos de /picoorb/ só entram depois que games.marcic.tech estiver no ar (docs/sdd-status.md).
const redirects = checkRedirects(root);
if (release.evaluation && redirects.status === "pending") results.push(ok(redirects.name, ["adiado até a Games estar no ar; marcic.tech segue servindo as páginas atuais"]));
else results.push(redirects);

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

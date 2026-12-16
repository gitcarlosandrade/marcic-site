// Arquivos de publicação e de continuidade: app-ads.txt, CNAME, .nojekyll, textos legais e URLs antigas.
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { ok, fail, pending } from "../result.mjs";

/** app-ads.txt precisa ser idêntico nos dois domínios (AC-036). */
export function checkAppAds(techDist, gamesDist) {
  const name = "app-ads.txt igual nos dois domínios";
  const a = join(techDist, "app-ads.txt");
  const b = join(gamesDist, "app-ads.txt");
  if (!existsSync(a) && !existsSync(b)) return pending(name, "o app-ads.txt ainda não está nos dois sites (T-36)");
  const problems = [];
  if (!existsSync(a)) problems.push("falta em marcic.tech");
  if (!existsSync(b)) problems.push("falta em games.marcic.tech");
  if (problems.length === 0 && readFileSync(a, "utf8") !== readFileSync(b, "utf8")) problems.push("conteúdos diferentes");
  return problems.length ? fail(name, problems) : ok(name);
}

/** O site da Games precisa levar CNAME e .nojekyll em todo build (ADR-0003). */
export function checkGamesPublishFiles(gamesDist, expectedHost = "games.marcic.tech") {
  const name = "CNAME e .nojekyll na saída da Games";
  const problems = [];
  const cname = join(gamesDist, "CNAME");
  if (!existsSync(cname)) problems.push("falta CNAME");
  else if (readFileSync(cname, "utf8").trim() !== expectedHost) problems.push(`CNAME deve conter "${expectedHost}"`);
  if (!existsSync(join(gamesDist, ".nojekyll"))) problems.push("falta .nojekyll");
  return problems.length ? fail(name, problems) : ok(name);
}

/** Textos legais travados por hash (AC-059 e política): mudou o texto, mudou o hash, a publicação para. */
export function sha256(text) { return createHash("sha256").update(text.replace(/\r\n/g, "\n")).digest("hex"); }

export function checkLegalLock(root) {
  const name = "textos legais travados por hash";
  const lockPath = join(root, "legal.lock.json");
  if (!existsSync(lockPath)) return pending(name, "legal.lock.json ainda não existe (T-33)");
  const lock = JSON.parse(readFileSync(lockPath, "utf8"));
  const problems = [];
  for (const [file, expected] of Object.entries(lock)) {
    const full = join(root, file);
    if (!existsSync(full)) { problems.push(`${file}: arquivo ausente`); continue; }
    const actual = sha256(readFileSync(full, "utf8"));
    if (actual !== expected) problems.push(`${file}: hash mudou (${actual.slice(0, 12)}… ≠ ${expected.slice(0, 12)}…); atualizar o travamento exige aprovação do proprietário`);
  }
  return problems.length ? fail(name, problems) : ok(name, [`${Object.keys(lock).length} arquivos`]);
}

/**
 * URLs antigas (ADR-0006): cada rota listada em `previous` precisa continuar em `current`,
 * a menos que esteja em `retired` (shared/retirement.json, com evidência aprovada).
 */
export function checkRetiredRoutes(previous, current, retired = []) {
  const name = "URLs antigas preservadas";
  const kept = new Set(current);
  const allowed = new Set(retired.map((r) => r.path));
  const removed = previous.filter((p) => !kept.has(p) && !allowed.has(p));
  return removed.length
    ? fail(name, removed.map((p) => `${p}: removida sem registro em shared/retirement.json`))
    : ok(name, [`${previous.length} rotas conferidas`]);
}

export function checkRedirects(root) {
  const name = "URLs antigas preservadas";
  const redirects = join(root, "shared", "redirects.json");
  if (!existsSync(redirects)) return pending(name, "shared/redirects.json ainda não existe (T-70)");
  const list = JSON.parse(readFileSync(redirects, "utf8"));
  const current = list.map((r) => r.from);
  const baselinePath = join(root, "shared", "legacy-routes.json");
  const previous = existsSync(baselinePath) ? JSON.parse(readFileSync(baselinePath, "utf8")) : current;
  const retiredPath = join(root, "shared", "retirement.json");
  const retired = existsSync(retiredPath) ? JSON.parse(readFileSync(retiredPath, "utf8")) : [];
  return checkRetiredRoutes(previous, current, retired);
}

/**
 * Modo de publicação (shared/release-mode.json). "evaluation" deixa rascunhos irem ao ar para o proprietário avaliar,
 * mas só com noindex em todas as páginas, e expira sozinho na data `until`. Qualquer outro valor é o modo normal.
 */
export function readReleaseMode(root, today = new Date()) {
  const path = join(root, "shared", "release-mode.json");
  if (!existsSync(path)) return { evaluation: false, problems: [] };
  const cfg = JSON.parse(readFileSync(path, "utf8"));
  if (cfg.mode !== "evaluation") return { evaluation: false, problems: [] };
  const until = new Date(`${cfg.until}T23:59:59Z`);
  if (Number.isNaN(until.getTime())) return { evaluation: false, problems: ["release-mode.json: `until` precisa ser uma data AAAA-MM-DD"] };
  if (today > until) return { evaluation: false, problems: [`modo de avaliação expirou em ${cfg.until}: aprove o conteúdo e troque o modo`] };
  return { evaluation: true, until: cfg.until, problems: [] };
}

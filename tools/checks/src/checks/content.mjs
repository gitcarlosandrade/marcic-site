// Conteúdo: paridade de idiomas, rascunhos e termos de controle (AC-002, AC-021, NFR-011, NFR-015).
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { ok, fail } from "../result.mjs";

export const LANG_DIRS = ["pt-BR", "en", "es"];

/** Termos de controle da especificação §9.1; exigem explicação na mesma frase. */
export const CONTROL_TERMS = [
  "API", "back-end", "backend", "front-end", "frontend", "framework", "stack", "cloud", "nuvem", "servidor", "server",
  "banco de dados", "database", "deploy", "DevOps", "microsserviços", "microservices", "microservicios", "refatoração",
  "refactoring", "refactorización", "legado", "legacy", "SaaS", "responsivo", "responsive", "UX/UI", "integração",
  "integration", "integración", "escalável", "scalable", "escalable", "código-fonte", "source code", "código fuente",
  "repositório", "repository", "repositorio",
];

/** Marcas de que a frase explica o termo (parênteses, travessão, dois-pontos ou fórmulas de reformulação). */
const GLOSS = /\(|—|–|:|\bou seja\b|\bisto é\b|\bthat is\b|\bi\.e\.|\bin other words\b|\bes decir\b|\bo sea\b/i;

/** Caminhos de chaves (a.b.c); vetores expandem por índice (a.0.b), então listas de tamanhos diferentes divergem. */
export function keyPaths(value, prefix = "") {
  if (value === null || typeof value !== "object") return [prefix];
  const entries = Array.isArray(value) ? value.map((v, i) => [String(i), v]) : Object.entries(value);
  if (entries.length === 0) return [prefix];
  return entries.flatMap(([k, v]) => keyPaths(v, prefix ? `${prefix}.${k}` : k));
}

export function stringLeaves(value, out = []) {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => stringLeaves(v, out));
  else if (value && typeof value === "object") Object.values(value).forEach((v) => stringLeaves(v, out));
  return out;
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");

/** Frases em que algum termo de controle aparece sem marca de explicação. */
export function unexplainedTerms(text, terms = CONTROL_TERMS) {
  const found = [];
  for (const sentence of text.split(/(?<=[.!?])\s+/)) {
    if (GLOSS.test(sentence)) continue;
    for (const term of terms) {
      const re = new RegExp(`(^|[^\\p{L}\\p{N}-])${escapeRe(term)}(?:s|es)?($|[^\\p{L}\\p{N}-])`, "iu"); // aceita plural simples
      if (re.test(sentence)) found.push({ term, sentence: sentence.trim() });
    }
  }
  return found;
}

/** Lê `<contentRoot>/<coleção>/<idioma>/*.yaml` de um site; a chave do arquivo é "coleção/nome.yaml". */
export function loadSiteContent(contentRoot) {
  const byLang = Object.fromEntries(LANG_DIRS.map((l) => [l, {}]));
  if (!existsSync(contentRoot)) return byLang;
  for (const collection of readdirSync(contentRoot).sort()) {
    for (const lang of LANG_DIRS) {
      const dir = join(contentRoot, collection, lang);
      if (!existsSync(dir)) continue;
      for (const f of readdirSync(dir).filter((n) => n.endsWith(".yaml")).sort()) {
        byLang[lang][`${collection}/${f}`] = parse(readFileSync(join(dir, f), "utf8"));
      }
    }
  }
  return byLang;
}

/**
 * `mustBeApproved`: prefixos de arquivo (ex.: "privacy/") que nunca podem estar em rascunho, nem no modo de avaliação.
 * Com medição ligada a nota de privacidade precisa estar aprovada (AC-090).
 */
export function checkContent(site, byLang, { publish = false, allowDrafts = false, mustBeApproved = [] } = {}) {
  const name = `conteúdo (${site})`;
  const problems = [];
  const notes = [];
  const files = new Set(LANG_DIRS.flatMap((l) => Object.keys(byLang[l] ?? {})));
  if (files.size === 0) problems.push("nenhum arquivo de conteúdo encontrado");
  for (const f of files) {
    const keySets = LANG_DIRS.map((l) => [l, byLang[l]?.[f] === undefined ? null : new Set(keyPaths(byLang[l][f]))]);
    const all = new Set(keySets.flatMap(([, s]) => (s ? [...s] : [])));
    for (const [l, s] of keySets) {
      if (s === null) { problems.push(`${l}/${f}: arquivo ausente`); continue; }
      const missing = [...all].filter((k) => !s.has(k));
      if (missing.length) problems.push(`${l}/${f}: faltam chaves: ${missing.join(", ")}`);
    }
    for (const l of LANG_DIRS) {
      const doc = byLang[l]?.[f];
      if (!doc) continue;
      if (doc.status === "draft") {
        const required = mustBeApproved.some((prefix) => f.startsWith(prefix));
        const blocks = required || (publish && !allowDrafts);
        (blocks ? problems : notes).push(`${l}/${f}: status draft${required ? " (a medição está ligada: este texto precisa estar aprovado)" : blocks ? " (bloqueia a publicação)" : ""}`);
      }
      for (const text of stringLeaves(doc)) {
        for (const { term, sentence } of unexplainedTerms(text)) {
          problems.push(`${l}/${f}: termo "${term}" sem explicação na frase: "${sentence}"`);
        }
      }
    }
  }
  return problems.length ? fail(name, problems, notes) : ok(name, notes);
}

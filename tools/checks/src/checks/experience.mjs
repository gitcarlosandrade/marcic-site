// Experiência (R-10): movimento pausável, página legível sem JavaScript e com movimento reduzido,
// imagens fora da primeira tela em `lazy`, orçamento de JavaScript e do primeiro carregamento (NFR-003, NFR-005, NFR-006).
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, posix } from "node:path";
import { gzipSync } from "node:zlib";
import { walk } from "../fs.mjs";
import { ok, fail } from "../result.mjs";

export const MAX_JS_GZ_BYTES = 20 * 1024;
export const MAX_FIRST_LOAD_BYTES = 600 * 1024;
export const MAX_SERVICE_WORDS = 60;

const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}(?:\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+)))?(?=[\\s>/])`, "i"));
  return m ? (m[2] ?? m[3] ?? m[4] ?? "") : undefined;
};
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "gi"))].map((m) => m[0]);

/** Controles de movimento e imagens de uma página gerada. */
export function auditExperience(file, html) {
  const problems = [];
  const P = (m) => problems.push(`${file}: ${m}`);
  const toggles = tags(html, "button").filter((t) => attr(t, "data-motion-toggle") !== undefined);
  if (/\sdata-orb-duel\b/.test(html) && toggles.length === 0) P("há movimento contínuo (duelo do orbe) sem o botão de pausa (WCAG 2.2.2, AC-060)");
  for (const t of toggles) if (attr(t, "hidden") === undefined) P("o botão de pausa deve nascer `hidden` (sem JavaScript ele não funciona e não deve aparecer)");
  for (const t of tags(html, "img")) {
    if (attr(t, "loading") === "lazy") continue;
    if (attr(t, "fetchpriority") === "high") continue; // imagem da primeira tela, declarada como tal
    P(`imagem fora da primeira tela sem loading="lazy": ${attr(t, "src") ?? "?"}`);
  }
  return problems;
}

/** Quebra o CSS em blocos com o contexto (pilha de preâmbulos) de cada lista de declarações. */
export function cssBlocks(css) {
  const src = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const stack = [];
  const out = [];
  let buf = "";
  for (const ch of src) {
    if (ch === "{") { stack.push(buf.trim()); buf = ""; }
    else if (ch === "}") { if (buf.trim()) out.push({ context: [...stack], decls: buf }); stack.pop(); buf = ""; }
    else buf += ch;
  }
  return out;
}

const inKeyframes = (ctx) => ctx.some((c) => /^@(-webkit-)?keyframes/i.test(c));
const inContext = (ctx, re) => ctx.some((c) => c.startsWith("@") && re.test(c));

/**
 * Sem JavaScript, ou com movimento reduzido, nada pode ficar escondido nem animado:
 * `opacity: 0` só dentro de `@media (scripting: enabled)` e animações só dentro de `(prefers-reduced-motion: no-preference)`.
 */
export function motionCssProblems(css, label = "css") {
  const problems = [];
  for (const { context, decls } of cssBlocks(css)) {
    if (inKeyframes(context)) continue;
    const sel = context.filter((c) => !c.startsWith("@")).pop() ?? "";
    if (/(^|[;\s])opacity\s*:\s*0(?![\d.])/i.test(decls) && !inContext(context, /scripting\s*:\s*enabled/i)) {
      problems.push(`${label}: \`${sel}\` esconde com opacity: 0 fora de @media (scripting: enabled); sem JavaScript o conteúdo sumiria`);
    }
    if (/(^|[;\s])animation(-name)?\s*:\s*(?!none\b)\S/i.test(decls) && !inContext(context, /prefers-reduced-motion\s*:\s*no-preference/i)) {
      problems.push(`${label}: \`${sel}\` anima fora de @media (prefers-reduced-motion: no-preference)`);
    }
  }
  return problems;
}

/** Soma de bytes comprimidos (gzip) do JavaScript entregue. */
export function jsGzipBytes(files, read) {
  return files.filter((f) => f.endsWith(".js")).reduce((n, f) => n + gzipSync(read(f)).length, 0);
}

/** Peso do primeiro carregamento de uma página: HTML, CSS, JS, fontes pré-carregadas e imagens não `lazy` (bytes sem compressão, cenário pessimista). */
export function firstLoadBytes(file, html, sizeOf) {
  const refs = new Set();
  const own = (u) => (u && !/^(https?:)?\/\//i.test(u) ? u.split(/[?#]/)[0] : undefined);
  for (const t of tags(html, "link")) if (/stylesheet|preload|modulepreload/.test(attr(t, "rel") ?? "")) refs.add(own(attr(t, "href")));
  for (const t of tags(html, "script")) refs.add(own(attr(t, "src")));
  for (const t of tags(html, "img")) if (attr(t, "loading") !== "lazy") refs.add(own(attr(t, "src")));
  let total = Buffer.byteLength(html);
  for (const r of refs) {
    if (!r) continue;
    const rel = r.startsWith("/") ? r.slice(1) : posix.join(posix.dirname(file), r);
    total += sizeOf(rel) ?? 0;
  }
  return total;
}

/** Palavras por serviço (problema + quando faz sentido) nas homes da Tech, nos três idiomas (spec §9.1). */
export function serviceWordProblems(byLang, max = MAX_SERVICE_WORDS) {
  const problems = [];
  for (const [lang, files] of Object.entries(byLang)) {
    for (const [f, doc] of Object.entries(files)) {
      for (const item of doc?.services?.items ?? []) {
        const words = `${item.problem} ${item.when}`.trim().split(/\s+/).length;
        if (words > max) problems.push(`${lang}/${f}: serviço "${item.name}" com ${words} palavras (limite ${max})`);
      }
    }
  }
  return problems;
}

export function checkExperience(site, distDir) {
  const name = `experiência (${site})`;
  if (!existsSync(distDir)) return fail(name, [`pasta ${distDir} não existe; rode o build antes`]);
  const files = walk(distDir);
  const read = (f) => readFileSync(join(distDir, f));
  const sizeOf = (f) => (existsSync(join(distDir, f)) ? statSync(join(distDir, f)).size : undefined);
  const pages = files.filter((f) => f.endsWith(".html"));
  const problems = [];
  let worst = 0;
  for (const f of pages) {
    const html = read(f).toString("utf8");
    problems.push(...auditExperience(f, html));
    const bytes = firstLoadBytes(f, html, sizeOf);
    worst = Math.max(worst, bytes);
    if (bytes > MAX_FIRST_LOAD_BYTES) problems.push(`${f}: primeiro carregamento com ${Math.round(bytes / 1024)} KB (limite ${MAX_FIRST_LOAD_BYTES / 1024} KB)`);
  }
  for (const f of files.filter((x) => x.endsWith(".css"))) problems.push(...motionCssProblems(read(f).toString("utf8"), f));
  const js = jsGzipBytes(files, read);
  if (js > MAX_JS_GZ_BYTES) problems.push(`JavaScript com ${(js / 1024).toFixed(1)} KB comprimidos (limite ${MAX_JS_GZ_BYTES / 1024} KB)`);
  const notes = [`JS ${(js / 1024).toFixed(1)} KB gz`, `maior primeiro carregamento ${Math.round(worst / 1024)} KB`];
  return problems.length ? fail(name, problems, notes) : ok(name, notes);
}

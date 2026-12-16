// Verificações estáticas sobre o HTML gerado (`dist`): metadados, CSP, código em linha, terceiros e links.
// O que só se vê em execução (violações de CSP, cookies reais) é conferido no navegador (T-21/T-22).
import { readFileSync, existsSync } from "node:fs";
import { join, posix } from "node:path";
import { walk } from "../fs.mjs";
import { ok, fail } from "../result.mjs";

const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return m ? (m[2] ?? m[3] ?? m[4]) : undefined;
};
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "gi"))].map((m) => m[0]);

/** Idioma esperado pelo caminho; null = página que escolhe o próprio idioma (ex.: 404 trilíngue). */
export function expectedLang(file) {
  if (file === "404.html") return null;
  if (isSingleUrlPage(file)) return "en";
  if (file.startsWith("en/")) return "en";
  if (file.startsWith("es/")) return "es";
  return "pt-BR";
}

/** Política e suporte: uma URL só com três seções (#pt, #en, #es); o idioma do <html> é o da página-base, sem hreflang. */
export function isSingleUrlPage(file) {
  return /^picoorb\/(privacy|support)\/index\.html$/.test(file);
}

export function routeOf(file) {
  return "/" + file.replace(/index\.html$/, "");
}

export function auditPage(file, html, origin, { noindex = false } = {}) {
  const problems = [];
  const P = (m) => problems.push(`${file}: ${m}`);

  const lang = attr(tags(html, "html")[0] ?? "", "lang");
  const want = expectedLang(file);
  if (!lang) P("falta `lang` em <html>");
  else if (want && lang !== want && !isSingleUrlPage(file)) P(`lang="${lang}" mas o caminho pede "${want}"`);

  if (!/<title>\s*\S[^<]*<\/title>/i.test(html)) P("falta <title> com texto");
  const metas = tags(html, "meta");
  const desc = metas.find((m) => attr(m, "name") === "description");
  if (!desc || !(attr(desc, "content") ?? "").trim()) P("falta meta description");

  const csp = metas.find((m) => (attr(m, "http-equiv") ?? "").toLowerCase() === "content-security-policy");
  const cspValue = csp ? attr(csp, "content") ?? "" : "";
  if (!csp) P("falta a política CSP (meta)");
  else {
    if (!/script-src 'self'/.test(cspValue)) P("CSP sem `script-src 'self'`");
    if (/unsafe-inline|unsafe-eval/.test(cspValue)) P("CSP permite código em linha");
  }

  const robots = metas.find((m) => attr(m, "name") === "robots");
  const hasNoindex = /noindex/i.test(attr(robots ?? "", "content") ?? "");
  if (noindex && !hasNoindex) P("modo de avaliação exige <meta name=\"robots\" content=\"noindex\"> em todas as páginas");
  if (!noindex && hasNoindex) P("página com noindex fora do modo de avaliação");

  if (want !== null && isSingleUrlPage(file)) {
    const links = tags(html, "link");
    const canonical = links.find((l) => attr(l, "rel") === "canonical");
    const expectedCanonical = new URL(routeOf(file), origin).href;
    if (!canonical) P("falta link canonical");
    else if (attr(canonical, "href") !== expectedCanonical) P(`canonical "${attr(canonical, "href")}" diverge de "${expectedCanonical}"`);
    if (links.some((l) => attr(l, "hreflang"))) P("página de URL única não deve declarar hreflang");
    for (const id of ["pt", "en", "es"]) {
      if (!new RegExp(`<section\\b[^>]*\\bid=["']${id}["']`, "i").test(html)) P(`falta a seção #${id}`);
    }
  } else if (want !== null) {
    const links = tags(html, "link");
    const canonical = links.find((l) => attr(l, "rel") === "canonical");
    const expectedCanonical = new URL(routeOf(file), origin).href;
    if (!canonical) P("falta link canonical");
    else if (attr(canonical, "href") !== expectedCanonical) P(`canonical "${attr(canonical, "href")}" diverge de "${expectedCanonical}"`);
    const alts = new Map(links.filter((l) => attr(l, "rel") === "alternate" && attr(l, "hreflang")).map((l) => [attr(l, "hreflang"), attr(l, "href")]));
    for (const code of ["pt-BR", "en", "es", "x-default"]) {
      const href = alts.get(code);
      if (!href) P(`falta hreflang="${code}"`);
      else if (!/^https:\/\//.test(href)) P(`hreflang="${code}" precisa de URL absoluta`);
    }
  }

  if (/<script\b(?![^>]*\bsrc=)[^>]*>/i.test(html)) P("<script> em linha (bloqueado pela CSP)");
  if (/<style\b/i.test(html)) P("<style> em linha (bloqueado pela CSP)");
  if (/\sstyle\s*=\s*["']/i.test(html.replace(/<!--[\s\S]*?-->/g, ""))) P("atributo style em linha (bloqueado pela CSP)");
  if (/\son[a-z]+\s*=\s*["']/i.test(html)) P("manipulador de evento em linha (bloqueado pela CSP)");

  const subresources = [
    ...tags(html, "script").map((t) => attr(t, "src")),
    ...tags(html, "img").map((t) => attr(t, "src")),
    ...tags(html, "iframe").map((t) => attr(t, "src")),
    ...tags(html, "source").map((t) => attr(t, "src")),
    ...tags(html, "link").filter((t) => /stylesheet|preload|modulepreload|icon/.test(attr(t, "rel") ?? "")).map((t) => attr(t, "href")),
  ].filter(Boolean);
  for (const u of subresources) if (/^(https?:)?\/\//i.test(u)) P(`recurso externo carregado automaticamente: ${u}`);

  return problems;
}

/** Links internos: arquivo existe e, se houver âncora, o `id` existe na página de destino. */
export function auditLinks(file, html, distFiles, readHtml, origin) {
  const problems = [];
  const refs = [
    ...tags(html, "a").map((t) => attr(t, "href")),
    ...tags(html, "link").map((t) => attr(t, "href")),
    ...tags(html, "script").map((t) => attr(t, "src")),
    ...tags(html, "img").map((t) => attr(t, "src")),
  ].filter((r) => r !== undefined);
  for (const raw of refs) {
    if (/^(mailto:|tel:|javascript:)/i.test(raw)) continue;
    let ref = raw;
    if (/^https?:\/\//i.test(ref)) {
      if (!ref.startsWith(origin)) continue; // outro domínio: fora do alcance desta verificação
      ref = ref.slice(origin.length) || "/";
    }
    if (ref.startsWith("//")) continue;
    const [pathAndQuery, hash = ""] = ref.split("#");
    const path = pathAndQuery.split("?")[0];
    const target = path === "" ? file : posix.normalize(path.startsWith("/") ? path.slice(1) : posix.join(posix.dirname(file), path));
    const candidates = path === "" ? [file] : target.endsWith("/") || target === "." || target === "" ? [posix.join(target === "." ? "" : target, "index.html")] : [target, posix.join(target, "index.html")];
    const found = candidates.find((c) => distFiles.has(c));
    if (!found) { problems.push(`${file}: link quebrado "${raw}"`); continue; }
    if (hash && found.endsWith(".html")) {
      const targetHtml = found === file ? html : readHtml(found);
      if (!new RegExp(`\\sid\\s*=\\s*["']${hash.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["']`).test(targetHtml)) {
        problems.push(`${file}: âncora "#${hash}" não existe em ${found}`);
      }
    }
  }
  return problems;
}

export function checkDist(site, distDir, origin, { noindex = false } = {}) {
  const name = `HTML gerado (${site})`;
  if (!existsSync(distDir)) return fail(name, [`pasta ${distDir} não existe; rode o build antes`]);
  const files = walk(distDir);
  const set = new Set(files);
  const cache = new Map();
  const readHtml = (f) => { if (!cache.has(f)) cache.set(f, readFileSync(join(distDir, f), "utf8")); return cache.get(f); };
  const pages = files.filter((f) => f.endsWith(".html"));
  if (pages.length === 0) return fail(name, ["nenhuma página HTML gerada"]);
  const problems = pages.flatMap((f) => [...auditPage(f, readHtml(f), origin, { noindex }), ...auditLinks(f, readHtml(f), set, readHtml, origin)]);
  return problems.length ? fail(name, problems, [`${pages.length} páginas`]) : ok(name, [`${pages.length} páginas`]);
}

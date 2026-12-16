// Verificações de SEO sobre o HTML gerado (A-34; FR-084 a FR-086, NFR-025; AC-070, AC-071, AC-073).
// Puro: recebe o HTML e funções de leitura, devolve a lista de problemas. A integração está em dist.mjs.
import { isSingleUrlPage } from "./dist.mjs";

export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 160;
export const OG_SIZE = { width: 1200, height: 630 };
export const OG_MAX_BYTES = 200 * 1024;

const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return m ? (m[2] ?? m[3] ?? m[4]) : undefined;
};
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "gi"))].map((m) => m[0]);

export function decodeEntities(s) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
}

const normalize = (s) => decodeEntities(s).replace(/\s+/g, " ").trim();

/** Texto que a pessoa lê (e o título e a descrição do cartão), sem scripts nem estilos. */
export function pageText(html) {
  const body = html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ");
  return normalize(body);
}

export const titleOf = (html) => normalize((html.match(/<title>([\s\S]*?)<\/title>/i) ?? [, ""])[1]);
export const descriptionOf = (html) => {
  const tag = tags(html, "meta").find((t) => attr(t, "name") === "description");
  return tag ? normalize(attr(tag, "content") ?? "") : "";
};

/** Largura e altura de um JPEG (marcador SOF); null se não for JPEG válido. */
export function jpegSize(buf) {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) { i += 1; continue; }
    const marker = buf[i + 1];
    if (marker === 0xff) { i += 1; continue; }
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    }
    i += 2 + buf.readUInt16BE(i + 2);
  }
  return null;
}

const LOCALE = { "pt-BR": "pt_BR", en: "en_US", es: "es_ES" };

/**
 * @param {string} file caminho relativo da página no dist
 * @param {string} html
 * @param {{ origin: string, lang: string|null, readBinary: (path: string) => Buffer|undefined }} ctx
 */
export function auditSeoPage(file, html, { origin, lang, readBinary }) {
  if (file === "404.html") return [];
  const problems = [];
  const P = (m) => problems.push(`${file}: ${m}`);
  const title = titleOf(html);
  const description = descriptionOf(html);

  if (!title) P("sem <title>");
  else if (title.length > TITLE_MAX) P(`título com ${title.length} caracteres (limite ${TITLE_MAX})`);
  if (!description) P("sem descrição");
  else if (description.length > DESCRIPTION_MAX) P(`descrição com ${description.length} caracteres (limite ${DESCRIPTION_MAX})`);

  if (!isSingleUrlPage(file)) {
    const h1 = (html.match(/<h1\b/gi) ?? []).length;
    if (h1 !== 1) P(`precisa de exatamente um <h1> (há ${h1})`);
  }

  const meta = new Map();
  for (const t of tags(html, "meta")) {
    const key = attr(t, "property") ?? attr(t, "name");
    if (key && /^(og|twitter):/.test(key)) meta.set(key, [...(meta.get(key) ?? []), normalize(attr(t, "content") ?? "")]);
  }
  const one = (key) => meta.get(key)?.[0];
  const canonical = tags(html, "link").find((l) => attr(l, "rel") === "canonical");
  for (const [key, want] of [["og:title", title], ["og:description", description], ["twitter:title", title], ["twitter:description", description]]) {
    if (one(key) !== want) P(`${key} diverge do ${key.endsWith("title") ? "título" : "texto da descrição"} da página`);
  }
  if (canonical && one("og:url") !== attr(canonical, "href")) P("og:url diverge do canonical");
  if (one("twitter:card") !== "summary_large_image") P('twitter:card precisa ser "summary_large_image"');
  if (lang && one("og:locale") !== LOCALE[lang]) P(`og:locale deveria ser ${LOCALE[lang]}`);
  if (!one("og:image:alt") || !one("twitter:image:alt")) P("a imagem de compartilhamento está sem texto alternativo");

  const image = one("og:image");
  if (!image) P("sem og:image");
  else {
    if (one("twitter:image") !== image) P("twitter:image diverge de og:image");
    let path;
    try { const u = new URL(image); path = u.origin === origin ? u.pathname : undefined; } catch { path = undefined; }
    if (!path) P(`og:image precisa ser URL absoluta do próprio site: ${image}`);
    else {
      const bytes = readBinary(path.replace(/^\//, ""));
      if (!bytes) P(`imagem de compartilhamento ausente no dist: ${path}`);
      else {
        const size = jpegSize(bytes);
        if (!size) P(`${path} não é um JPEG válido`);
        else if (size.width !== OG_SIZE.width || size.height !== OG_SIZE.height) P(`${path} mede ${size.width}×${size.height}, esperado ${OG_SIZE.width}×${OG_SIZE.height}`);
        if (bytes.length > OG_MAX_BYTES) P(`${path} pesa ${Math.round(bytes.length / 1024)} KB (limite ${OG_MAX_BYTES / 1024} KB)`);
      }
    }
  }
  problems.push(...auditJsonLd(file, html));
  return problems;
}

const FORBIDDEN_RATING = /"(aggregateRating|review|ratingValue|reviewRating)"/;

/** JSON-LD: parseia, não inventa nota nem avaliação, e o que afirma está no texto da página (AC-073). */
export function auditJsonLd(file, html) {
  const problems = [];
  const P = (m) => problems.push(`${file}: ${m}`);
  const blocks = [...html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  const text = `${pageText(html)} ${titleOf(html)} ${descriptionOf(html)}`;
  for (const raw of blocks) {
    let data;
    try { data = JSON.parse(raw); } catch { P("JSON-LD não é JSON válido"); continue; }
    if (FORBIDDEN_RATING.test(raw)) P("JSON-LD com nota ou avaliação (proibido sem dado real)");
    const types = [data["@type"]].flat();
    const mustAppear = (value, what) => {
      if (typeof value === "string" && value.trim() !== "" && !text.includes(normalize(value))) P(`JSON-LD (${types.join("+")}): ${what} "${value}" não aparece no texto da página`);
    };
    if (types.includes("FAQPage")) {
      for (const q of data.mainEntity ?? []) { mustAppear(q.name, "pergunta"); mustAppear(q.acceptedAnswer?.text, "resposta"); }
    }
    if (types.includes("BreadcrumbList")) for (const it of data.itemListElement ?? []) mustAppear(it.name, "item");
    if (types.some((t) => ["Organization", "WebSite", "VideoGame", "MobileApplication"].includes(t))) mustAppear(data.name, "nome");
    if (types.includes("VideoGame")) mustAppear(data.description, "descrição");
  }
  return problems;
}

/** Títulos e descrições únicos no site inteiro (FR-084), sem a 404. */
export function auditUniqueness(pages, readHtml) {
  const problems = [];
  for (const [what, get] of [["título", titleOf], ["descrição", descriptionOf]]) {
    const seen = new Map();
    for (const f of pages.filter((p) => p !== "404.html")) {
      const v = get(readHtml(f));
      if (!v) continue;
      if (seen.has(v)) problems.push(`${f}: ${what} igual ao de ${seen.get(v)}`);
      else seen.set(v, f);
    }
  }
  return problems;
}

/** robots.txt e sitemap por modo de publicação (AC-070, ADR-0012). */
export function auditRobotsAndSitemap({ noindex, origin, robots, sitemapUrls, readHtml, pages }) {
  const problems = [];
  if (robots === undefined) return ["robots.txt ausente"];
  if (!/^User-agent:\s*\*/mi.test(robots)) problems.push("robots.txt sem `User-agent: *`");
  if (/^Disallow:\s*\/\s*$/mi.test(robots)) problems.push("robots.txt bloqueia o site todo: o robô não veria o noindex nem as páginas");
  const hasSitemap = /^Sitemap:/mi.test(robots);
  if (noindex && hasSitemap) problems.push("no modo de avaliação o robots.txt não deve citar o sitemap");
  if (!noindex) {
    if (!new RegExp(`^Sitemap:\\s*${origin.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/`, "mi").test(robots)) problems.push("em produção o robots.txt precisa citar o sitemap do próprio site");
    for (const url of sitemapUrls) {
      const path = new URL(url).pathname;
      const file = pages.find((p) => "/" + p.replace(/index\.html$/, "") === path);
      if (!file) problems.push(`sitemap lista ${url}, que não existe no dist`);
      else if (/<meta\s+name=["']robots["'][^>]*noindex/i.test(readHtml(file))) problems.push(`sitemap lista ${url}, que tem noindex`);
    }
  }
  return problems;
}

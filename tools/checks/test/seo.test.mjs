import { test } from "node:test";
import assert from "node:assert/strict";
import { auditJsonLd, auditRobotsAndSitemap, auditSeoPage, auditUniqueness, jpegSize } from "../src/checks/seo.mjs";

const ORIGIN = "https://x.test";
const jpeg = (w, h, extra = 0) => {
  const b = Buffer.alloc(30 + extra);
  b[0] = 0xff; b[1] = 0xd8; b[2] = 0xff; b[3] = 0xc0; b.writeUInt16BE(17, 4); b[6] = 8; b.writeUInt16BE(h, 7); b.writeUInt16BE(w, 9);
  return b;
};
const IMG = `${ORIGIN}/img/og/tech-pt.jpg`;
const page = ({ title = "Título curto", desc = "Descrição curta.", h1 = "<h1>Olá</h1>", head = "", body = "", og = {} } = {}) => {
  const m = { "og:title": title, "og:description": desc, "og:url": `${ORIGIN}/`, "og:locale": "pt_BR", "og:image": IMG, "og:image:alt": "alt", "twitter:card": "summary_large_image", "twitter:title": title, "twitter:description": desc, "twitter:image": IMG, "twitter:image:alt": "alt", ...og };
  const metas = Object.entries(m).filter(([, v]) => v !== null).map(([k, v]) => `<meta ${k.startsWith("og:") ? "property" : "name"}="${k}" content="${v}">`).join("");
  return `<!doctype html><html lang="pt-BR"><head><title>${title}</title><meta name="description" content="${desc}"><link rel="canonical" href="${ORIGIN}/">${metas}${head}</head><body>${h1}${body}</body></html>`;
};
const ctx = (bytes = jpeg(1200, 630)) => ({ origin: ORIGIN, lang: "pt-BR", readBinary: (p) => (p === "img/og/tech-pt.jpg" && bytes ? bytes : undefined) });
const run = (html, c = ctx()) => auditSeoPage("index.html", html, c).join("\n");

test("página de SEO correta não tem problemas (AC-071, AC-072)", () => {
  assert.equal(run(page()), "");
});
test("falha de propósito: título e descrição acima do limite (AC-071)", () => {
  assert.match(run(page({ title: "x".repeat(61) })), /título com 61 caracteres/);
  assert.match(run(page({ desc: "x".repeat(161) })), /descrição com 161 caracteres/);
  assert.equal(run(page({ title: "x".repeat(60), desc: "x".repeat(160) })), "", "no limite exato passa");
});
test("falha de propósito: zero ou dois <h1> (AC-071)", () => {
  assert.match(run(page({ h1: "" })), /exatamente um <h1> \(há 0\)/);
  assert.match(run(page({ h1: "<h1>a</h1><h1>b</h1>" })), /exatamente um <h1> \(há 2\)/);
});
test("a 404 e as páginas de URL única (três seções) ficam isentas de um só <h1>, mas não dos limites", () => {
  assert.deepEqual(auditSeoPage("404.html", "<html></html>", ctx()), []);
  assert.equal(auditSeoPage("picoorb/privacy/index.html", page({ h1: "<h1>a</h1><h1>b</h1><h1>c</h1>" }), ctx()).join(), "");
});
test("falha de propósito: Open Graph ausente ou divergente (AC-072)", () => {
  assert.match(run(page({ og: { "og:title": "outro" } })), /og:title diverge/);
  assert.match(run(page({ og: { "og:description": null } })), /og:description diverge/);
  assert.match(run(page({ og: { "og:url": `${ORIGIN}/x/` } })), /og:url diverge do canonical/);
  assert.match(run(page({ og: { "twitter:card": "summary" } })), /summary_large_image/);
  assert.match(run(page({ og: { "og:locale": "en_US" } })), /og:locale deveria ser pt_BR/);
  assert.match(run(page({ og: { "og:image:alt": null } })), /sem texto alternativo/);
  assert.match(run(page({ og: { "twitter:image": `${ORIGIN}/outra.jpg` } })), /twitter:image diverge/);
});
test("falha de propósito: imagem de compartilhamento ausente, errada ou pesada (AC-072)", () => {
  assert.match(run(page(), ctx(null)), /ausente no dist/);
  assert.match(run(page(), ctx(jpeg(1200, 600))), /mede 1200×600/);
  assert.match(run(page(), ctx(jpeg(1200, 630, 201 * 1024))), /pesa 201 KB/);
  assert.match(run(page(), ctx(Buffer.from("não é jpeg"))), /não é um JPEG válido/);
  assert.match(run(page({ og: { "og:image": "https://outro.test/a.jpg", "twitter:image": "https://outro.test/a.jpg" } })), /URL absoluta do próprio site/);
});
test("jpegSize lê largura e altura", () => {
  assert.deepEqual(jpegSize(jpeg(1200, 630)), { width: 1200, height: 630 });
  assert.equal(jpegSize(Buffer.from([1, 2, 3, 4])), null);
});

/* ---------- JSON-LD ---------- */
const ld = (obj, body = "") => page({ body: `<p>${body}</p><script type="application/ld+json">${JSON.stringify(obj)}</script>` });
test("JSON-LD que coincide com o texto da página passa (AC-073)", () => {
  const html = ld({ "@type": "FAQPage", mainEntity: [{ "@type": "Question", name: "É grátis?", acceptedAnswer: { "@type": "Answer", text: "Sim, é grátis." } }] }, "É grátis? Sim, é grátis.");
  assert.deepEqual(auditJsonLd("index.html", html), []);
});
test("falha de propósito: JSON-LD que afirma o que a página não mostra (AC-073)", () => {
  const html = ld({ "@type": "FAQPage", mainEntity: [{ "@type": "Question", name: "Funciona offline?", acceptedAnswer: { "@type": "Answer", text: "Sim." } }] }, "Outra coisa.");
  assert.match(auditJsonLd("index.html", html).join(), /pergunta "Funciona offline\?" não aparece/);
});
test("falha de propósito: nota ou avaliação inventada e JSON quebrado (AC-073)", () => {
  assert.match(auditJsonLd("a.html", ld({ "@type": "VideoGame", name: "Olá", aggregateRating: { ratingValue: 5 } })).join(), /nota ou avaliação/);
  assert.match(auditJsonLd("a.html", ld({ "@type": "Organization", name: "Olá", review: [] })).join(), /nota ou avaliação/);
  assert.match(auditJsonLd("a.html", page({ body: `<script type="application/ld+json">{quebrado</script>` })).join(), /não é JSON válido/);
});
test("o nome do JSON-LD pode estar no título ou na descrição, não só no corpo", () => {
  assert.deepEqual(auditJsonLd("a.html", ld({ "@type": "VideoGame", name: "Título curto", description: "Descrição curta." })), []);
  assert.match(auditJsonLd("a.html", ld({ "@type": "VideoGame", name: "Inventado" })).join(), /nome "Inventado" não aparece/);
});

/* ---------- unicidade, robots e sitemap ---------- */
test("falha de propósito: título ou descrição repetidos entre páginas (AC-071)", () => {
  const pages = { "index.html": page({ title: "Igual" }), "en/index.html": page({ title: "Igual", desc: "Outra" }), "x/index.html": page({ title: "Outro", desc: "Outra" }) };
  const r = auditUniqueness(Object.keys(pages), (f) => pages[f]);
  assert.deepEqual(r, ["en/index.html: título igual ao de index.html", "x/index.html: descrição igual ao de en/index.html"]);
});
test("robots.txt: avaliação libera tudo sem sitemap; produção cita o sitemap e o sitemap não lista noindex (AC-070)", () => {
  const base = { origin: ORIGIN, pages: ["index.html", "en/index.html"], readHtml: (f) => (f === "en/index.html" ? '<meta name="robots" content="noindex, nofollow">' : "<html></html>"), sitemapUrls: [] };
  assert.deepEqual(auditRobotsAndSitemap({ ...base, noindex: true, robots: "User-agent: *\nAllow: /\n" }), []);
  assert.match(auditRobotsAndSitemap({ ...base, noindex: true, robots: "User-agent: *\nAllow: /\nSitemap: https://x.test/s.xml\n" }).join(), /não deve citar o sitemap/);
  assert.match(auditRobotsAndSitemap({ ...base, noindex: true, robots: "User-agent: *\nDisallow: /\n" }).join(), /bloqueia o site todo/);
  assert.match(auditRobotsAndSitemap({ ...base, noindex: false, robots: "User-agent: *\nAllow: /\n" }).join(), /precisa citar o sitemap/);
  const prod = { ...base, noindex: false, robots: "User-agent: *\nAllow: /\n\nSitemap: https://x.test/sitemap-index.xml\n" };
  assert.deepEqual(auditRobotsAndSitemap({ ...prod, sitemapUrls: [`${ORIGIN}/`] }), []);
  assert.match(auditRobotsAndSitemap({ ...prod, sitemapUrls: [`${ORIGIN}/en/`] }).join(), /tem noindex/);
  assert.match(auditRobotsAndSitemap({ ...prod, sitemapUrls: [`${ORIGIN}/nada/`] }).join(), /não existe no dist/);
  assert.equal(auditRobotsAndSitemap({ ...base, noindex: true, robots: undefined })[0], "robots.txt ausente");
});

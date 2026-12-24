import { test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkContent, unexplainedTerms } from "../src/checks/content.mjs";
import { auditMeasurement, auditPage, checkDist } from "../src/checks/dist.mjs";
import { buildCsp } from "../../../packages/ui/src/lib/csp.ts";
import { auditExperience, cssBlocks, firstLoadBytes, jsGzipBytes, motionCssProblems, serviceWordProblems, checkExperience } from "../src/checks/experience.mjs";
import { checkHeroBudget, checkImageBudget, checkPressBudget, checkVideoBudget, imagesIn, readHeroManifest } from "../src/checks/assets.mjs";
import { checkAppAds, checkGamesPublishFiles, checkLegalLock, checkRetiredRoutes, sha256 } from "../src/checks/files.mjs";

const tmp = () => mkdtempSync(join(tmpdir(), "marcic-checks-"));
const put = (dir, rel, text) => { const f = join(dir, rel); mkdirSync(join(f, ".."), { recursive: true }); writeFileSync(f, text); };

/* ---------- conteúdo ---------- */
const page = (extra = {}) => ({ status: "approved", title: "T", hero: { title: "a", lead: "b" }, ...extra });
const trio = (o = {}) => ({ "pt-BR": { "home.yaml": page() }, en: { "home.yaml": page() }, es: { "home.yaml": page() }, ...o });

test("conteúdo completo e aprovado passa (AC-002)", () => {
  assert.equal(checkContent("x", trio(), { publish: true }).status, "ok");
});
test("falha de propósito: chave ausente em es", () => {
  const r = checkContent("x", trio({ es: { "home.yaml": { status: "approved", title: "T", hero: { title: "a" } } } }));
  assert.equal(r.status, "fail");
  assert.match(r.problems.join("\n"), /es\/home.yaml: faltam chaves: hero\.lead/);
});
test("falha de propósito: arquivo ausente em en", () => {
  const r = checkContent("x", trio({ en: {} }));
  assert.match(r.problems.join("\n"), /en\/home.yaml: arquivo ausente/);
});
test("rascunho só bloqueia no modo de publicação (NFR-011)", () => {
  const d = trio({ es: { "home.yaml": page({ status: "draft" }) } });
  assert.equal(checkContent("x", d).status, "ok");
  const r = checkContent("x", d, { publish: true });
  assert.equal(r.status, "fail");
  assert.match(r.problems[0], /es\/home.yaml: status draft/);
});
test("termo de controle sem explicação reprova; com explicação passa (AC-021)", () => {
  assert.equal(unexplainedTerms("Criamos o seu aplicativo com uma API moderna.").length, 1);
  assert.equal(unexplainedTerms("Usamos uma API (a ponte entre dois sistemas).").length, 0);
  assert.equal(unexplainedTerms("Mexemos no código-fonte, ou seja, nas instruções do programa.").length, 0);
  assert.equal(unexplainedTerms("Falamos de APIs modernas.").length, 1, "plural também é detectado");
  assert.equal(unexplainedTerms("Hospedamos em servidores seguros.").length, 1);
  const r = checkContent("x", trio({ en: { "home.yaml": page({ title: "We host it in the cloud." }) } }));
  assert.equal(r.status, "fail");
});
test("palavra que apenas contém o termo não dispara ('rapidamente' contém 'api')", () => {
  assert.equal(unexplainedTerms("Fazemos rapidamente.").length, 0);
});

/* ---------- HTML gerado ---------- */
const ORIGIN = "https://marcic.tech";
const CSP = buildCsp({ measurement: false });
const good = (extra = "", lang = "pt-BR", route = "/") => `<!doctype html><html lang="${lang}"><head><meta http-equiv="Content-Security-Policy" content="${CSP}"><title>Oi</title><meta name="description" content="d"><link rel="canonical" href="${ORIGIN}${route}"><link rel="alternate" hreflang="pt-BR" href="${ORIGIN}/"><link rel="alternate" hreflang="en" href="${ORIGIN}/en/"><link rel="alternate" hreflang="es" href="${ORIGIN}/es/"><link rel="alternate" hreflang="x-default" href="${ORIGIN}/"></head><body><a href="#main">p</a><main id="main">${extra}</main></body></html>`;

test("página correta não tem problemas (AC-009)", () => {
  assert.deepEqual(auditPage("index.html", good(), ORIGIN), []);
  assert.deepEqual(auditPage("en/index.html", good("", "en", "/en/"), ORIGIN), []);
});
test("falha de propósito: lang errado para o caminho", () => {
  assert.match(auditPage("en/index.html", good("", "pt-BR", "/en/"), ORIGIN).join("\n"), /lang="pt-BR" mas o caminho pede "en"/);
});
test("falha de propósito: sem canonical, hreflang e descrição", () => {
  const html = `<!doctype html><html lang="pt-BR"><head><meta http-equiv="Content-Security-Policy" content="script-src 'self'"><title>Oi</title></head><body></body></html>`;
  const p = auditPage("index.html", html, ORIGIN).join("\n");
  assert.match(p, /falta meta description/);
  assert.match(p, /falta link canonical/);
  assert.match(p, /falta hreflang="x-default"/);
});
test("falha de propósito: script, estilo e atributo style em linha; recurso de terceiro", () => {
  const html = good(`<script>alert(1)</script><style>a{}</style><p style="color:red">x</p><img src="https://cdn.exemplo.com/a.png"><button onclick="x()">b</button>`);
  const p = auditPage("index.html", html, ORIGIN).join("\n");
  assert.match(p, /<script> em linha/);
  assert.match(p, /<style> em linha/);
  assert.match(p, /atributo style em linha/);
  assert.match(p, /recurso externo carregado automaticamente: https:\/\/cdn\.exemplo\.com\/a\.png/);
  assert.match(p, /manipulador de evento em linha/);
});
test("falha de propósito: CSP ausente ou permissiva", () => {
  const sem = good().replace(/<meta http-equiv[^>]*>/, "");
  assert.match(auditPage("index.html", sem, ORIGIN).join("\n"), /falta a política CSP/);
  const frouxa = good().replace("script-src 'self'", "script-src 'self' 'unsafe-inline'");
  assert.match(auditPage("index.html", frouxa, ORIGIN).join("\n"), /permite código em linha/);
});
test("404 trilíngue é isento de lang por caminho e de canonical", () => {
  const html = `<!doctype html><html lang="pt-BR"><head><meta http-equiv="Content-Security-Policy" content="${CSP}"><title>x</title><meta name="description" content="d"></head><body></body></html>`;
  assert.deepEqual(auditPage("404.html", html, ORIGIN), []);
});
test("link interno quebrado e âncora inexistente reprovam (AC-054)", () => {
  const d = tmp();
  try {
    put(d, "index.html", good(`<a href="/nao-existe/">x</a><a href="/en/#contato">ok</a><a href="/en/#fantasma">y</a><a href="mailto:a@b.c">m</a><a href="https://outro.site/">fora</a>`));
    put(d, "en/index.html", good(`<h2 id="contato">c</h2>`, "en", "/en/"));
    const r = checkDist("t", d, ORIGIN);
    assert.equal(r.status, "fail");
    const p = r.problems.join("\n");
    assert.match(p, /link quebrado "\/nao-existe\/"/);
    assert.match(p, /âncora "#fantasma" não existe em en\/index\.html/);
    assert.doesNotMatch(p, /contato/);
    assert.doesNotMatch(p, /outro\.site|mailto/);
  } finally { rmSync(d, { recursive: true, force: true }); }
});
test("dist ausente falha com instrução, não passa em silêncio", () => {
  const r = checkDist("t", join(tmpdir(), "nao-existe-marcic"), ORIGIN);
  assert.equal(r.status, "fail");
  assert.match(r.problems[0], /rode o build/);
});

/* ---------- imagens ---------- */
test("orçamento de imagens: passa, e falha por imagem grande e por total (NFR-005)", () => {
  assert.equal(checkImageBudget("x", [{ path: "a.avif", bytes: 100 * 1024 }]).status, "ok");
  const big = checkImageBudget("x", [{ path: "a.png", bytes: 201 * 1024 }]);
  assert.equal(big.status, "fail");
  assert.match(big.problems[0], /a\.png: 201 KB/);
  const many = checkImageBudget("x", Array.from({ length: 70 }, (_, i) => ({ path: `i${i}.avif`, bytes: 190 * 1024 })));
  assert.match(many.problems.join("\n"), /total 13\.0 MB/);
});

/* ---------- arquivos de publicação e continuidade ---------- */
test("app-ads.txt: pendente, igual passa e diferente falha (AC-036)", () => {
  const a = tmp(), b = tmp();
  try {
    assert.equal(checkAppAds(a, b).status, "pending");
    put(a, "app-ads.txt", "google.com, pub-1, DIRECT, f0\n");
    put(b, "app-ads.txt", "google.com, pub-1, DIRECT, f0\n");
    assert.equal(checkAppAds(a, b).status, "ok");
    put(b, "app-ads.txt", "google.com, pub-2, DIRECT, f0\n");
    assert.equal(checkAppAds(a, b).status, "fail");
    rmSync(join(b, "app-ads.txt"));
    assert.match(checkAppAds(a, b).problems[0], /falta em games/);
  } finally { rmSync(a, { recursive: true, force: true }); rmSync(b, { recursive: true, force: true }); }
});
test("CNAME e .nojekyll: presentes passam; ausentes ou com host errado falham (ADR-0003)", () => {
  const d = tmp();
  try {
    assert.equal(checkGamesPublishFiles(d).status, "fail");
    put(d, "CNAME", "games.marcic.tech\n"); put(d, ".nojekyll", "");
    assert.equal(checkGamesPublishFiles(d).status, "ok");
    put(d, "CNAME", "outro.exemplo\n");
    assert.match(checkGamesPublishFiles(d).problems[0], /deve conter "games\.marcic\.tech"/);
  } finally { rmSync(d, { recursive: true, force: true }); }
});
test("textos legais: pendente sem lock; passa com hash; falha ao mudar o texto", () => {
  const d = tmp();
  try {
    assert.equal(checkLegalLock(d).status, "pending");
    put(d, "politica.md", "texto original\n");
    put(d, "legal.lock.json", JSON.stringify({ "politica.md": sha256("texto original\n") }));
    assert.equal(checkLegalLock(d).status, "ok");
    put(d, "politica.md", "texto alterado\n");
    const r = checkLegalLock(d);
    assert.equal(r.status, "fail");
    assert.match(r.problems[0], /hash mudou/);
    put(d, "politica.md", "texto original\r\n");
    assert.equal(checkLegalLock(d).status, "ok", "fim de linha do Windows não conta como mudança");
  } finally { rmSync(d, { recursive: true, force: true }); }
});
test("URLs antigas: remover uma rota sem retirement.json bloqueia (AC-041, AC-059)", () => {
  const antigas = ["/picoorb/privacy/", "/picoorb/support/", "/picoorb/"];
  assert.equal(checkRetiredRoutes(antigas, antigas).status, "ok");
  const r = checkRetiredRoutes(antigas, ["/picoorb/privacy/", "/picoorb/"]);
  assert.equal(r.status, "fail");
  assert.match(r.problems[0], /\/picoorb\/support\/: removida sem registro/);
  assert.equal(checkRetiredRoutes(antigas, ["/picoorb/privacy/", "/picoorb/"], [{ path: "/picoorb/support/" }]).status, "ok");
});

/* ---------- modo de avaliação, URL única, listas ---------- */
import { readReleaseMode } from "../src/checks/files.mjs";
const releaseRoot = (cfg) => {
  const dir = tmp();
  put(dir, "shared/release-mode.json", JSON.stringify(cfg));
  return dir;
};
test("modo de avaliação vale até a data e expira sozinho", () => {
  const dir = releaseRoot({ mode: "evaluation", until: "2027-01-03" });
  assert.equal(readReleaseMode(dir, new Date("2026-12-20T00:00:00Z")).evaluation, true);
  const late = readReleaseMode(dir, new Date("2027-01-04T12:00:00Z"));
  assert.equal(late.evaluation, false);
  assert.match(late.problems.join(), /expirou/);
});
test("sem arquivo ou com outro modo, vale o modo normal", () => {
  assert.equal(readReleaseMode(tmp()).evaluation, false);
  assert.equal(readReleaseMode(releaseRoot({ mode: "normal" })).evaluation, false);
});
test("no modo de avaliação toda página precisa de noindex; fora dele, não pode ter", () => {
  const withNoindex = good('').replace("<title>", '<meta name="robots" content="noindex, nofollow"><title>');
  assert.deepEqual(auditPage("index.html", withNoindex, ORIGIN, { noindex: true }), []);
  assert.match(auditPage("index.html", good(), ORIGIN, { noindex: true }).join(), /exige .*noindex/);
  assert.match(auditPage("index.html", withNoindex, ORIGIN, { noindex: false }).join(), /noindex fora do modo de avaliação/);
});
test("rascunho passa na publicação só quando o modo de avaliação permite", () => {
  const byLang = trio({ "pt-BR": { "home.yaml": page({ status: "draft" }) }, en: { "home.yaml": page({ status: "draft" }) }, es: { "home.yaml": page({ status: "draft" }) } });
  assert.equal(checkContent("x", byLang, { publish: true }).status, "fail");
  assert.equal(checkContent("x", byLang, { publish: true, allowDrafts: true }).status, "ok");
});
test("página de URL única: canonical próprio, sem hreflang, três seções", () => {
  const sections = ["pt", "en", "es"].map((id) => `<section id="${id}"></section>`).join("");
  const single = `<!doctype html><html lang="en"><head><meta http-equiv="Content-Security-Policy" content="${CSP}"><title>T</title><meta name="description" content="d"><link rel="canonical" href="${ORIGIN}/picoorb/privacy/"></head><body><main>${sections}</main></body></html>`;
  assert.deepEqual(auditPage("picoorb/privacy/index.html", single, ORIGIN), []);
  const lanternas = single.replace("/picoorb/", "/lanternas/");
  assert.deepEqual(auditPage("lanternas/privacy/index.html", lanternas, ORIGIN), []);
  const comHreflang = single.replace("</head>", '<link rel="alternate" hreflang="en" href="https://x/"></head>');
  assert.match(auditPage("picoorb/privacy/index.html", comHreflang, ORIGIN).join(), /não deve declarar hreflang/);
  assert.match(auditPage("picoorb/privacy/index.html", single.replace('<section id="es"></section>', ""), ORIGIN).join(), /falta a seção #es/);
});

/* ---------- personagens do topo (R-02, NFR-005 rev. 3) ---------- */
test("topo da Games dentro de 150 KB passa", () => {
  const sizes = { "pico-512.webp": 30 * 1024, "golden-dragon-512.webp": 41 * 1024 };
  assert.equal(checkHeroBudget({ hero: Object.keys(sizes) }, (f) => sizes[f] ?? null).status, "ok");
});
test("falha de propósito: topo da Games acima de 150 KB", () => {
  const r = checkHeroBudget({ hero: ["a.webp", "b.webp"] }, () => 80 * 1024);
  assert.equal(r.status, "fail");
  assert.match(r.problems.join("\n"), /acima de 150 KB/);
});
test("falha de propósito: arquivo do topo ausente e manifest sem hero", () => {
  assert.match(checkHeroBudget({ hero: ["x.webp"] }, () => null).problems.join("\n"), /x\.webp: arquivo ausente/);
  assert.equal(checkHeroBudget({}, () => 1).status, "fail");
});
test("o manifest real dos personagens existe e cabe no orçamento", () => {
  const dir = tmp();
  assert.equal(readHeroManifest(dir), null);
  const real = readHeroManifest(join(import.meta.dirname, "..", "..", "..", "sites", "games", "public"));
  assert.ok(real, "sites/games/public/img/characters/manifest.json deve existir");
  assert.equal(checkHeroBudget(real.manifest, real.sizeOf).status, "ok");
});

/* ---------- experiência (R-10) ---------- */
const GOOD_CSS = "@media (scripting: enabled) and (prefers-reduced-motion: no-preference) { [data-reveal]:not(.in) { opacity: 0; animation: safe 0s 4s forwards; } }";
test("movimento: opacity 0 e animação dentro das media queries passam", () => {
  assert.deepEqual(motionCssProblems(GOOD_CSS), []);
  assert.deepEqual(motionCssProblems("@keyframes pop { from { opacity: 0; } } .a { opacity: 0.5; animation: none; }"), []);
});
test("falha de propósito: opacity 0 fora de scripting: enabled (esconde sem JS)", () => {
  const p = motionCssProblems(".x { opacity: 0; }");
  assert.equal(p.length, 1);
  assert.match(p[0], /sem JavaScript o conteúdo sumiria/);
});
test("falha de propósito: animação fora de no-preference (ignora reduce)", () => {
  const p = motionCssProblems("@media (scripting: enabled) { .x { animation: bob 2s infinite; } }");
  assert.match(p.join(), /prefers-reduced-motion: no-preference/);
});
test("o analisador de CSS mantém o contexto aninhado e entende CSS minificado", () => {
  const b = cssBlocks("@media (a){.x{opacity:0}}");
  assert.deepEqual(b, [{ context: ["@media (a)", ".x"], decls: "opacity:0" }]);
  assert.deepEqual(motionCssProblems("@media (scripting:enabled) and (prefers-reduced-motion:no-preference){.x{opacity:0;animation:a 1s}}"), []);
});
const toggle = '<button data-motion-toggle hidden type="button">Pausar</button>';
const duel = '<div data-orb-duel><img src="/a.webp" fetchpriority="high"/>' + toggle + "</div>";
test("página com duelo, botão de pausa oculto e imagens lazy passa", () => {
  assert.deepEqual(auditExperience("index.html", duel + '<img src="/b.webp" loading="lazy">'), []);
});
test("falha de propósito: duelo sem botão de pausa", () => {
  assert.match(auditExperience("index.html", '<div data-orb-duel></div>').join(), /sem o botão de pausa/);
});
test("falha de propósito: botão de pausa visível sem JavaScript", () => {
  assert.match(auditExperience("index.html", duel.replace(" hidden", "")).join(), /nascer `hidden`/);
});
test("falha de propósito: imagem fora da primeira tela sem lazy", () => {
  assert.match(auditExperience("index.html", duel + '<img src="/b.webp">').join(), /sem loading="lazy": \/b\.webp/);
});
test("primeiro carregamento soma HTML, CSS, JS e só as imagens não lazy", () => {
  const html = '<link rel="stylesheet" href="/a.css"><script src="/a.js"></script><img src="/x.webp"><img src="/y.webp" loading="lazy"><link rel="stylesheet" href="https://f.example/x.css">';
  const sizes = { "a.css": 1000, "a.js": 500, "x.webp": 2000, "y.webp": 99999 };
  assert.equal(firstLoadBytes("index.html", html, (f) => sizes[f]), Buffer.byteLength(html) + 3500);
});
test("JavaScript é medido em gzip e só conta arquivos .js", () => {
  const big = randomBytes(30000); // incompressível: o gzip fica perto do tamanho original
  assert.ok(jsGzipBytes(["a.js", "b.css"], () => big) > 20 * 1024);
  assert.ok(jsGzipBytes(["a.js"], () => Buffer.from("x".repeat(5000))) < 200);
  assert.equal(jsGzipBytes(["b.css"], () => big), 0);
});
test("checkExperience: dist com pausa, lazy e CSS corretos passa; JS gigante e CSS que esconde reprovam", () => {
  const dir = tmp();
  put(dir, "index.html", `<html><link rel="stylesheet" href="/s.css">${duel}</html>`);
  put(dir, "s.css", GOOD_CSS);
  assert.equal(checkExperience("x", dir).status, "ok");
  put(dir, "s.css", ".h { opacity: 0 }");
  assert.equal(checkExperience("x", dir).status, "fail");
  put(dir, "s.css", GOOD_CSS);
  put(dir, "big.js", randomBytes(30000));
  assert.match(checkExperience("x", dir).problems.join(), /KB comprimidos/);
  rmSync(dir, { recursive: true });
});
test("serviços: até 60 palavras passam; 61 falha", () => {
  const svc = (n) => ({ services: { items: [{ name: "S", problem: "a ".repeat(n - 1).trim(), when: "b" }] } });
  assert.deepEqual(serviceWordProblems({ "pt-BR": { "home.yaml": svc(60) } }), []);
  assert.match(serviceWordProblems({ en: { "home.yaml": svc(61) } }).join(), /en\/home.yaml: serviço "S" com 61 palavras/);
});

test("kit de imprensa: orçamento próprio, fora do teto das imagens da página (ADR-0013)", () => {
  assert.equal(checkPressBudget("x", []).status, "ok");
  assert.equal(checkPressBudget("x", [{ path: "press/a.png", bytes: 600 * 1024 }]).status, "ok");
  assert.equal(checkPressBudget("x", [{ path: "press/a.png", bytes: 701 * 1024 }]).status, "fail");
  const many = Array.from({ length: 16 }, (_, i) => ({ path: `press/${i}.png`, bytes: 690 * 1024 }));
  assert.equal(checkPressBudget("x", many).status, "fail");
});

test("os arquivos do kit de imprensa não entram na conta das imagens da página", async () => {
  const { mkdtempSync, mkdirSync, writeFileSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const dir = mkdtempSync(join(tmpdir(), "img-"));
  mkdirSync(join(dir, "press", "picoorb"), { recursive: true });
  writeFileSync(join(dir, "press", "picoorb", "a.png"), "x");
  writeFileSync(join(dir, "b.png"), "x");
  assert.deepEqual(imagesIn(dir).map((e) => e.path), ["b.png"]);
});

test("vídeos: ≤ 6 MB cada e ≤ 15 MB no total (ADR-0013, AC-081)", () => {
  assert.equal(checkVideoBudget("x", []).status, "ok");
  assert.equal(checkVideoBudget("x", [{ path: "video/a.mp4", bytes: 5 * 1048576 }]).status, "ok");
  assert.equal(checkVideoBudget("x", [{ path: "video/a.mp4", bytes: 7 * 1048576 }]).status, "fail");
  const three = ["a", "b", "c"].map((n) => ({ path: `video/${n}.mp4`, bytes: 4.9 * 1048576 }));
  assert.equal(checkVideoBudget("x", three).status, "ok");
  assert.equal(checkVideoBudget("x", [...three, { path: "video/d.mp4", bytes: 4.9 * 1048576 }]).status, "fail");
});

/* ---------- medição, CSP e JSON-LD (A-27; AC-084, AC-090, AC-091) ---------- */
const measuredHead = `<meta name="marcic-ga" content="G-TEST123456" data-consent-version="1">`;
const measuredBody = `<div data-consent-banner hidden></div><button data-consent-open hidden></button><a href="/privacidade/">Privacidade</a>`;
const withMeasurement = (html, { csp = buildCsp({ measurement: true }), head = measuredHead, body = measuredBody } = {}) =>
  html.replace(CSP, csp).replace("</head>", `${head}</head>`).replace("</body>", `${body}</body>`);

test("com medição, a CSP esperada, a faixa, as preferências e o link da nota passam (AC-090)", () => {
  assert.deepEqual(auditPage("index.html", withMeasurement(good()), ORIGIN), []);
});
test("falha de propósito: CSP da medição fora da lista do ADR-0010 (mutação na CSP)", () => {
  const frouxa = withMeasurement(good(), { csp: buildCsp({ measurement: true }) + "; img-src https://*.google.com" });
  assert.match(auditPage("index.html", frouxa, ORIGIN).join("\n"), /CSP diverge da esperada/);
  const extra = withMeasurement(good(), { csp: buildCsp({ measurement: true }).replace("script-src 'self'", "script-src 'self' https://cdn.example") });
  assert.match(auditPage("index.html", extra, ORIGIN).join("\n"), /CSP diverge da esperada/);
});
test("falha de propósito: medição ligada com a CSP sem o Google, ou sem medição com a CSP do Google (AC-084)", () => {
  assert.match(auditPage("index.html", withMeasurement(good(), { csp: CSP }), ORIGIN).join("\n"), /CSP diverge/);
  assert.match(auditPage("index.html", good().replace(CSP, buildCsp({ measurement: true })), ORIGIN).join("\n"), /CSP diverge/);
});
test("falha de propósito: medição sem faixa, sem preferências ou sem link da nota (AC-090)", () => {
  assert.match(auditPage("index.html", withMeasurement(good(), { body: "" }), ORIGIN).join("\n"), /sem a faixa/);
  assert.match(auditPage("index.html", withMeasurement(good(), { body: `<div data-consent-banner></div><a href="/privacidade/">x</a>` }), ORIGIN).join("\n"), /sem o controle/);
  assert.match(auditPage("index.html", withMeasurement(good(), { body: `<div data-consent-banner></div><button data-consent-open></button>` }), ORIGIN).join("\n"), /sem link para a nota/);
});
test("falha de propósito: faixa ou referência ao Google sem medição (AC-091)", () => {
  assert.match(auditPage("index.html", good(`<div data-consent-banner></div>`), ORIGIN).join("\n"), /sem medição configurada/);
  assert.match(auditPage("index.html", good(`<p>https://www.googletagmanager.com/gtag/js</p>`), ORIGIN).join("\n"), /referência ao Google/);
});
test("falha de propósito: preconnect e dns-prefetch para o Google são proibidos (ADR-0010)", () => {
  const html = (rel) => withMeasurement(good(), { head: `${measuredHead}<link rel="${rel}" href="https://www.googletagmanager.com">` });
  assert.match(auditPage("index.html", html("preconnect"), ORIGIN).join("\n"), /preconnect\/dns-prefetch/);
  assert.match(auditPage("index.html", html("dns-prefetch"), ORIGIN).join("\n"), /preconnect\/dns-prefetch/);
});
test("JSON-LD é o único script em linha aceito; qualquer outro continua proibido (ADR-0010)", () => {
  assert.deepEqual(auditPage("index.html", good(`<script type="application/ld+json">{"@context":"https://schema.org"}</script>`), ORIGIN), []);
  assert.match(auditPage("index.html", good(`<script>alert(1)</script>`), ORIGIN).join("\n"), /<script> em linha/);
  assert.match(auditPage("index.html", good(`<script type="module">alert(1)</script>`), ORIGIN).join("\n"), /<script> em linha/);
});
test("medição é tudo ou nada: páginas sem o meta, nota ausente ou script de medição ausente reprovam (AC-090)", () => {
  const pagesAll = ["index.html", "en/index.html", "es/index.html", "privacidade/index.html", "en/privacidade/index.html", "es/privacidade/index.html"];
  const withScript = (src) => `<html><head>${measuredHead}</head><body><script type="module" src="${src}"></script></body></html>`;
  const without = `<html><head></head><body></body></html>`;
  const files = { "_astro/m.js": "const a='marcic-ga'" };
  assert.deepEqual(auditMeasurement(pagesAll, () => withScript("/_astro/m.js"), (f) => files[f]), []);
  assert.match(auditMeasurement(pagesAll, (f) => (f === "en/index.html" ? without : withScript("/_astro/m.js")), (f) => files[f]).join("\n"), /só em parte das páginas/);
  assert.match(auditMeasurement(pagesAll.slice(0, 4), () => withScript("/_astro/m.js"), (f) => files[f]).join("\n"), /sem a nota de privacidade/);
  assert.match(auditMeasurement(pagesAll, () => withScript("/_astro/other.js"), () => "nada").join("\n"), /nenhum script/);
  assert.deepEqual(auditMeasurement(pagesAll, () => without, () => undefined), [], "sem medição em nenhuma página não há o que exigir");
});
test("com medição, a nota de privacidade em rascunho reprova mesmo no modo de avaliação (AC-090)", () => {
  const d = trio({ es: { "privacy/privacy.yaml": page({ status: "draft" }) }, en: { "privacy/privacy.yaml": page() }, "pt-BR": { "privacy/privacy.yaml": page() } });
  assert.equal(checkContent("x", d, { allowDrafts: true }).status, "ok");
  const r = checkContent("x", d, { allowDrafts: true, mustBeApproved: ["privacy/"] });
  assert.equal(r.status, "fail");
  assert.match(r.problems.join("\n"), /a medição está ligada/);
});

test("sem medição, um .js com o endereço do Google no dist reprova (AC-091)", () => {
  const dir = mkdtempSync(join(tmpdir(), "dist-"));
  put(dir, "index.html", good());
  put(dir, "_astro/m.js", "const u='https://www.googletagmanager.com/gtag/js'");
  const r = checkDist("x", dir, ORIGIN);
  assert.equal(r.status, "fail");
  assert.match(r.problems.join("\n"), /script de medição presente sem medição configurada/);
});

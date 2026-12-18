// Verificação em navegador de medição e consentimento (A-28; AC-061 a AC-065, AC-088 a AC-095).
// Monta os dois sites com um identificador de TESTE (G-TEST123456) numa pasta temporária, serve-os em dois endereços
// diferentes (localhost e 127.0.0.1: cookies e localStorage separados, como os dois domínios reais) e dirige o Chrome.
//   npm run verify:browser                  Google bloqueado (determinístico; roda na CI)
//   npm run verify:browser -- --google=real  Google real: PORTÃO DE PUBLICAÇÃO (AC-095), precisa de internet
//   --no-build  reaproveita o build da execução anterior   --keep  não apaga a pasta temporária
import { createServer } from "node:http";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { GOOGLE_CONNECT_HOSTS, GOOGLE_IMG_HOSTS, GOOGLE_SCRIPT_HOSTS } from "../../../packages/ui/src/lib/csp.ts";
import { EVENTS } from "../../../packages/ui/src/analytics/events.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const REAL = process.argv.includes("--google=real");
const TEST_ID = "G-TEST123456";
const SETTLE_MS = REAL ? 3500 : 400;

const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".woff2": "font/woff2", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".xml": "application/xml", ".txt": "text/plain" };
const hostPattern = (h) => new RegExp(`^${h.replace("https://", "").replace(/\./g, "\\.").replace("*", "[a-z0-9-]+")}$`);
const ALLOWED_GOOGLE = [...GOOGLE_SCRIPT_HOSTS, ...GOOGLE_IMG_HOSTS, ...GOOGLE_CONNECT_HOSTS].map(hostPattern);
const isGoogleAllowed = (host) => ALLOWED_GOOGLE.some((re) => re.test(host));
// Eventos automáticos da base do GA4 (não são da "medição aprimorada") e os nossos, da lista fechada (FR-078).
const BASE_AUTO = new Set(["page_view", "session_start", "first_visit", "user_engagement"]);
const LIST = new Set([...BASE_AUTO, ...Object.keys(EVENTS)]);

function findChrome() {
  const candidates = [process.env.CHROME_PATH, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser"].filter(Boolean);
  const found = candidates.find((p) => existsSync(p));
  if (!found) throw new Error("Chrome não encontrado: defina CHROME_PATH.");
  return found;
}

function serve(dir) {
  const server = createServer((req, res) => {
    const url = new URL(req.url, "http://x");
    let file = normalize(join(dir, decodeURIComponent(url.pathname)));
    if (!file.startsWith(dir)) { res.writeHead(403).end(); return; }
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
    if (!existsSync(file)) { res.writeHead(404, { "content-type": "text/html" }).end("404"); return; }
    res.writeHead(200, { "content-type": MIME[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve({ server, port: server.address().port })));
}

const results = [];
const check = (name, cond, detail = "") => results.push({ name, ok: Boolean(cond), detail: cond ? "" : String(detail) });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Linhas de coleta do GA4 enviadas ao Google: query da URL + cada linha do corpo (vários eventos por envio). */
function parseCollect(requests) {
  const out = [];
  for (const r of requests) {
    if (!/\/g\/collect/.test(r.url)) continue;
    const base = Object.fromEntries(new URL(r.url).searchParams);
    const lines = (r.body ?? "").split("\n").filter(Boolean);
    if (lines.length === 0) out.push(base);
    for (const line of lines) out.push({ ...base, ...Object.fromEntries(new URLSearchParams(line)) });
  }
  return out;
}

async function openPage(browser, ctx, label) {
  const page = await ctx.newPage();
  const requests = [];
  const logs = [];
  page.on("request", (r) => requests.push({ url: r.url(), body: r.postData(), t: Date.now(), type: r.resourceType() }));
  // Peso transferido dos terceiros (NFR-021: até 175 KB por carregamento), contado na rede.
  const thirdParty = { bytes: 0 };
  if (REAL) {
    const cdp = await page.createCDPSession();
    await cdp.send("Network.enable");
    const urls = new Map();
    cdp.on("Network.requestWillBeSent", (e) => urls.set(e.requestId, e.request.url));
    cdp.on("Network.loadingFinished", (e) => { if (/google|doubleclick/.test(new URL(urls.get(e.requestId) ?? "http://x/").hostname)) thirdParty.bytes += e.encodedDataLength; });
  }
  page.on("console", (m) => { if (m.type() === "error") logs.push(m.text()); });
  page.on("pageerror", (e) => logs.push(String(e)));
  await page.evaluateOnNewDocument(() => {
    window.__csp = [];
    window.__cls = 0;
    document.addEventListener("securitypolicyviolation", (e) => window.__csp.push(`${e.violatedDirective} ${e.blockedURI}`));
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch {}
    // Impede que o clique em mailto: ou wa.me abra outro programa ou saia da página durante o teste.
    document.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest("a[href^='mailto:'], a[href^='https://wa.me/']"); if (a) e.preventDefault(); });
  });
  if (!REAL) {
    await page.setRequestInterception(true);
    page.on("request", (r) => {
      const host = new URL(r.url()).hostname;
      if (/google|doubleclick/.test(host)) r.abort("blockedbyclient"); else r.continue();
    });
  }
  return { page, requests, logs, label, thirdParty };
}

const cookiesOf = async (page) => (await page.createCDPSession().then(async (c) => { const r = await c.send("Network.getAllCookies"); await c.detach(); return r.cookies; }));
const gaCookies = (cookies) => cookies.filter((c) => /^_ga(_|$)/.test(c.name));
const layer = (page) => page.evaluate(() => (window.dataLayer || []).map((a) => Array.from(a)));
const storageKeys = (page) => page.evaluate(async () => ({
  local: Object.keys(localStorage),
  session: Object.keys(sessionStorage),
  idb: indexedDB.databases ? (await indexedDB.databases()).map((d) => d.name) : [],
}));
const go = async (p, url) => { await p.page.goto(url, { waitUntil: "load" }); await sleep(SETTLE_MS); };
const bannerHidden = (page) => page.evaluate(() => document.querySelector("[data-consent-banner]").hidden);

async function scenarios(browser, sites) {
  for (const [name, base] of Object.entries(sites)) {
    const url = (path) => `${base}${path}`;
    const home = name === "games" ? "/picoorb/" : "/";
    const utm = "?utm_source=qr&utm_medium=site&utm_campaign=teste&x=segredo";
    const tag = (s) => `${name}: ${s}`;

    // --- Estado inicial (AC-061, AC-088, AC-094) ---
    {
      const ctx = await browser.createBrowserContext();
      const p = await openPage(browser, ctx);
      await go(p, url(home + utm + "#trecho"));
      const dl = await layer(p.page);
      check(tag("inicial: o consentimento padrão é a primeira chamada do gtag e tudo é negado"), JSON.stringify(dl[0]) === JSON.stringify(["consent", "default", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" }]), JSON.stringify(dl[0]));
      check(tag("inicial: url_passthrough não é usado"), !JSON.stringify(dl).includes("url_passthrough"));
      check(tag("inicial: a faixa aparece e é uma região nomeada"), !(await bannerHidden(p.page)) && await p.page.evaluate(() => { const b = document.querySelector("[data-consent-banner]"); return (b.tagName === "SECTION" || b.getAttribute("role") === "region") && Boolean(document.getElementById(b.getAttribute("aria-labelledby"))); }));
      const cookies = await cookiesOf(p.page);
      check(tag("inicial: 0 cookies (AC-061)"), cookies.length === 0, JSON.stringify(cookies.map((c) => c.name)));
      const keys = await storageKeys(p.page);
      check(tag("inicial: nada em localStorage, sessionStorage nem IndexedDB"), keys.local.length === 0 && keys.session.length === 0 && keys.idb.length === 0, JSON.stringify(keys));
      const sizes = await p.page.evaluate(() => ["[data-consent-accept]", "[data-consent-refuse]"].map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }));
      check(tag("inicial: Aceitar e Recusar têm o mesmo tamanho e alvo ≥ 44 px (AC-065)"), sizes[0][0] === sizes[1][0] && sizes[0][1] === sizes[1][1] && sizes[0][1] >= 44, JSON.stringify(sizes));
      check(tag("inicial: a faixa não desloca o layout (CLS)"), (await p.page.evaluate(() => window.__cls)) < 0.001);
      const googleHosts = [...new Set(p.requests.map((r) => new URL(r.url).hostname).filter((h) => /google|doubleclick|gstatic/.test(h)))];
      check(tag("inicial: só origens do Google da lista do ADR-0010 (AC-088)"), googleHosts.every(isGoogleAllowed), googleHosts.join(", "));
      const external = [...new Set(p.requests.map((r) => new URL(r.url)).filter((u) => /^https?:$/.test(u.protocol) && !["127.0.0.1", "localhost"].includes(u.hostname)).map((u) => u.hostname))];
      check(tag("inicial: nenhuma origem externa além das do Google"), external.every(isGoogleAllowed), external.join(", "));
      const firstOwnScript = p.requests.find((r) => r.type === "script" && /127\.0\.0\.1|localhost/.test(r.url));
      const firstGoogle = p.requests.find((r) => /googletagmanager|google-analytics/.test(r.url));
      check(tag("inicial: o script próprio vem antes de qualquer requisição ao Google (ordem real)"), !firstGoogle || (firstOwnScript && firstOwnScript.t <= firstGoogle.t));
      check(tag("inicial: sem preconnect nem dns-prefetch para o Google"), await p.page.evaluate(() => !document.querySelector("link[rel=preconnect][href*=google], link[rel=dns-prefetch][href*=google]")));
      check(tag("inicial: 0 violações de CSP (AC-095)"), (await p.page.evaluate(() => window.__csp)).length === 0, (await p.page.evaluate(() => window.__csp)).join("; "));
      check(tag("inicial: sem erros no console"), p.logs.filter((l) => !/ERR_BLOCKED_BY_CLIENT/.test(l)).length === 0, p.logs.join(" | "));
      if (REAL) {
        const collect = parseCollect(p.requests);
        check(tag("inicial [Google real]: há sinais de coleta e todos com consentimento negado (gcs=G100)"), collect.length > 0 && collect.every((c) => c.gcs === "G100"), JSON.stringify(collect.map((c) => [c.en, c.gcs])));
        check(tag("inicial [Google real]: a URL enviada tem só origem, caminho e utm_* (AC-094)"), collect.every((c) => !c.dl || c.dl === `${base}${home}?utm_source=qr&utm_medium=site&utm_campaign=teste`), JSON.stringify(collect.map((c) => c.dl)));
        check(tag("inicial [Google real]: nenhum Set-Cookie nem cookie criado (AC-088)"), (await cookiesOf(p.page)).length === 0);
      }
      await ctx.close();
    }

    // --- Recusar (AC-063) ---
    {
      const ctx = await browser.createBrowserContext();
      const p = await openPage(browser, ctx);
      await go(p, url(home));
      await p.page.click("[data-consent-refuse]");
      check(tag("recusar: a faixa some e a escolha é anunciada"), (await bannerHidden(p.page)) && (await p.page.$eval("[data-consent-status]", (e) => e.textContent.length > 0)));
      const stored = await p.page.evaluate(() => JSON.parse(localStorage.getItem("marcic-consent")));
      check(tag("recusar: grava só { v, c, t } em marcic-consent"), stored && stored.c === "denied" && stored.v === 1 && typeof stored.t === "number" && Object.keys(stored).sort().join() === "c,t,v", JSON.stringify(stored));
      await go(p, url(home));
      check(tag("recusar: depois de recarregar a faixa não volta"), await bannerHidden(p.page));
      await go(p, url(name === "games" ? "/picoorb/baixar/" : "/en/"));
      check(tag("recusar: em outra página a faixa não volta e há 0 cookies"), (await bannerHidden(p.page)) && (await cookiesOf(p.page)).length === 0);
      const dl = await layer(p.page);
      check(tag("recusar: o consentimento padrão continua negado ao carregar"), dl[0][2].analytics_storage === "denied");
      if (REAL) check(tag("recusar [Google real]: todos os sinais com gcs=G100"), parseCollect(p.requests).every((c) => c.gcs === "G100"));
      await ctx.close();
    }

    // --- Aceitar, eventos, UTM, revogar (AC-062, AC-064, AC-067, AC-089, AC-094) ---
    {
      const ctx = await browser.createBrowserContext();
      const p = await openPage(browser, ctx);
      await go(p, url(home + utm));
      await p.page.click("[data-consent-accept]");
      check(tag("aceitar: a URL (com UTM) não muda ao aceitar (AC-069)"), p.page.url() === url(home + utm), p.page.url());
      const dl1 = await layer(p.page);
      const update = dl1.filter((a) => a[1] === "update").at(-1);
      check(tag("aceitar: só analytics_storage vira concedido"), update && update[2].analytics_storage === "granted" && update[2].ad_storage === "denied" && update[2].ad_user_data === "denied" && update[2].ad_personalization === "denied", JSON.stringify(update));
      await go(p, url(home + utm));
      check(tag("aceitar: depois de recarregar a faixa não volta e o padrão já é concedido, só em analytics"), (await bannerHidden(p.page)) && (await layer(p.page))[0][2].analytics_storage === "granted" && (await layer(p.page))[0][2].ad_storage === "denied");
      // Eventos da lista: troca de idioma e e-mail de contato.
      const switchSummary = await p.page.$("details.lang-drop > summary");
      if (switchSummary) await switchSummary.click();
      const switchLink = await p.page.$("[data-track='language_switch']");
      check(tag("eventos: o seletor de idioma está instrumentado"), Boolean(switchLink));
      if (switchLink) { await p.page.evaluate(() => document.addEventListener("click", (e) => { if (e.target.closest("a")) e.preventDefault(); }, true)); await switchLink.click(); }
      const emailLink = await p.page.$("a[data-track='contact_click']");
      check(tag("eventos: o contato por WhatsApp está instrumentado"), Boolean(emailLink));
      if (emailLink) await emailLink.evaluate((e) => e.click());
      await sleep(300);
      const events = (await layer(p.page)).filter((a) => a[0] === "event");
      const names = events.map((e) => e[1]);
      check(tag("eventos: cada ação emite exatamente 1 evento da lista, com parâmetros da lista"), names.filter((n) => n === "language_switch").length === (switchLink ? 1 : 0) && names.filter((n) => n === "contact_click").length === (emailLink ? 1 : 0) && names.every((n) => Object.keys(EVENTS).includes(n)), JSON.stringify(events));
      check(tag("eventos: nenhum dado pessoal (nem e-mail) nos parâmetros"), !/@|marcic\.tech/.test(JSON.stringify(events)), JSON.stringify(events));
      const keys = await storageKeys(p.page);
      check(tag("aceitar: a medição não cria outra chave além de marcic-consent (ADR-0009, decisão 7)"), keys.local.join() === "marcic-consent" && keys.session.length === 0 && keys.idb.length === 0, JSON.stringify(keys));
      if (REAL) {
        await sleep(1500);
        const cookies = gaCookies(await cookiesOf(p.page));
        const names2 = cookies.map((c) => c.name).sort();
        check(tag("aceitar [Google real]: cookies _ga e _ga_TEST123456"), names2.join() === "_ga,_ga_TEST123456", names2.join());
        check(tag("aceitar [Google real]: cookies só do endereço (sem domínio compartilhado), Lax, Secure, ~180 dias (AC-089)"), cookies.every((c) => !c.domain.startsWith(".") && c.sameSite === "Lax" && c.secure && c.expires > Date.now() / 1000 + 170 * 86400 && c.expires < Date.now() / 1000 + 181 * 86400), JSON.stringify(cookies.map((c) => [c.domain, c.sameSite, c.secure, c.expires])));
        const collect = parseCollect(p.requests);
        check(tag("aceitar [Google real]: há envios com consentimento concedido (gcs=G101)"), collect.some((c) => c.gcs === "G101"));
        const en = [...new Set(collect.map((c) => c.en).filter(Boolean))];
        check(tag("aceitar [Google real]: nomes de evento só da lista; nenhum da medição aprimorada (AC-094)"), en.every((n) => LIST.has(n)) && !en.some((n) => /^(scroll|click|file_download|view_search_results|video_|form_)/.test(n)), en.join(", "));
        check(tag("aceitar [Google real]: UTM chega ao Google e nenhum e-mail sai nas requisições (AC-069, AC-067)"), collect.some((c) => (c.dl || "").includes("utm_campaign=teste")) && !p.requests.some((r) => /%40|@/.test(r.url + (r.body ?? "")) && /google/.test(r.url)));
        check(tag("aceitar [Google real]: terceiros transferem até 175 KB (NFR-021)"), p.thirdParty.bytes > 0 && p.thirdParty.bytes <= 175 * 1024, `${Math.round(p.thirdParty.bytes / 1024)} KB`);
        console.log(`  peso do Google nesta página: ${Math.round(p.thirdParty.bytes / 1024)} KB`);
        check(tag("aceitar [Google real]: 0 violações de CSP (AC-095)"), (await p.page.evaluate(() => window.__csp)).length === 0, (await p.page.evaluate(() => window.__csp)).join("; "));
      } else {
        // Sem o Google, o teste planta cookies com os nomes do GA4 para provar a limpeza.
        await p.page.evaluate(() => { document.cookie = "_ga=GA1.1.1.1; path=/"; document.cookie = "_ga_TEST123456=GS2.1; path=/"; document.cookie = "outro=1; path=/"; });
      }
      // Revogar pelo rodapé (AC-064).
      await p.page.click("[data-consent-open]");
      check(tag("revogar: o controle do rodapé reabre a faixa e leva o foco ao primeiro botão"), !(await bannerHidden(p.page)) && (await p.page.evaluate(() => document.activeElement.hasAttribute("data-consent-accept"))));
      await p.page.click("[data-consent-refuse]");
      const after = gaCookies(await cookiesOf(p.page));
      check(tag("revogar: os cookies de medição saem na hora"), after.length === 0, after.map((c) => c.name).join());
      check(tag("revogar: o Google recebe 'negado' (update) ao revogar"), (await layer(p.page)).filter((a) => a[1] === "update").at(-1)[2].analytics_storage === "denied");
      check(tag("revogar: cookies de outros donos são preservados"), REAL || (await p.page.evaluate(() => document.cookie.includes("outro=1"))));
      await go(p, url(home));
      check(tag("revogar: depois de recarregar continua negado e sem cookies"), (await layer(p.page))[0][2].analytics_storage === "denied" && gaCookies(await cookiesOf(p.page)).length === 0);
      await ctx.close();
    }

    // --- Escolha vencida e versão trocada (AC-085, AC-092) ---
    for (const [label, mutate] of [["versão do texto trocada", "v = 0"], ["escolha vencida (13 meses)", "t = Date.now() - 400 * 86400000"]]) {
      const ctx = await browser.createBrowserContext();
      const p = await openPage(browser, ctx);
      await go(p, url(home));
      await p.page.click("[data-consent-accept]");
      await p.page.evaluate((m) => { document.cookie = "_ga=GA1.1.9.9; path=/"; document.cookie = "_ga_TEST123456=GS2.1.9; path=/"; const s = JSON.parse(localStorage.getItem("marcic-consent")); new Function("s", `s.${m}`)(s); localStorage.setItem("marcic-consent", JSON.stringify(s)); }, mutate);
      await go(p, url(home));
      check(tag(`${label}: a faixa volta`), !(await bannerHidden(p.page)));
      check(tag(`${label}: os cookies de medição existentes foram apagados e o padrão é negado`), gaCookies(await cookiesOf(p.page)).length === 0 && (await layer(p.page))[0][2].analytics_storage === "denied", JSON.stringify(gaCookies(await cookiesOf(p.page)).map((c) => c.name)));
      await ctx.close();
    }

    // --- Ligação entre domínios com o estado negado (AC-093) ---
    {
      const ctx = await browser.createBrowserContext();
      const p = await openPage(browser, ctx);
      await go(p, url(home + "?_gl=1*abc*_ga*MTIz&utm_source=qr"));
      check(tag("_gl: sai da URL antes de qualquer envio quando não há consentimento"), !p.page.url().includes("_gl") && p.page.url().includes("utm_source=qr"), p.page.url());
      check(tag("_gl: não aparece em nenhuma requisição de coleta"), !p.requests.some((r) => /collect/.test(r.url) && /_gl/.test(r.url + (r.body ?? ""))));
      await ctx.close();
    }

    // --- Teclado: Esc fecha só depois de haver escolha (ADR-0011) ---
    {
      const ctx = await browser.createBrowserContext();
      const p = await openPage(browser, ctx);
      await go(p, url(home));
      await p.page.keyboard.press("Escape");
      check(tag("teclado: Esc não esconde a pergunta enquanto não há escolha"), !(await bannerHidden(p.page)));
      await p.page.focus("[data-consent-refuse]");
      await p.page.keyboard.press("Enter");
      check(tag("teclado: Enter em Recusar responde e esconde a faixa"), await bannerHidden(p.page));
      await p.page.focus("[data-consent-open]");
      await p.page.keyboard.press("Enter");
      check(tag("teclado: o controle do rodapé abre pelo teclado"), !(await bannerHidden(p.page)));
      await p.page.keyboard.press("Escape");
      check(tag("teclado: Esc fecha a faixa quando já há escolha"), await bannerHidden(p.page));
      await ctx.close();
    }
  }

  // --- Duas escolhas, uma por site (AC-089) ---
  {
    const ctx = await browser.createBrowserContext();
    const a = await openPage(browser, ctx);
    await go(a, `${sites.games}/picoorb/`);
    await a.page.click("[data-consent-accept]");
    const b = await openPage(browser, ctx);
    await go(b, `${sites.tech}/`);
    check("dois sites: aceitar em games não vale em tech (a faixa aparece)", !(await bannerHidden(b.page)));
    check("dois sites: tech não tem cookie de medição", gaCookies(await cookiesOf(b.page)).filter((c) => c.domain.includes("localhost") || true && new URL(sites.tech).hostname === c.domain.replace(/^\./, "")).length === 0);
    check("dois sites: tech não herdou a chave de consentimento", (await storageKeys(b.page)).local.length === 0);
    await ctx.close();
  }
}

async function main() {
  const out = mkdtempSync(join(tmpdir(), "marcic-verify-"));
  const dist = { tech: join(out, "tech"), games: join(out, "games") };
  if (!process.argv.includes("--no-build")) {
    for (const s of ["tech", "games"]) {
      execFileSync("npm", ["run", "build", "-w", `@marcic/site-${s}`, "--", "--outDir", dist[s]], { cwd: root, env: { ...process.env, MARCIC_MEASUREMENT_ID: TEST_ID, ASTRO_TELEMETRY_DISABLED: "1" }, stdio: "pipe" });
    }
  }
  const tech = await serve(dist.tech);
  const games = await serve(dist.games);
  const sites = { tech: `http://localhost:${tech.port}`, games: `http://127.0.0.1:${games.port}` };
  const browser = await puppeteer.launch({ executablePath: findChrome(), headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  try {
    console.log(`Google ${REAL ? "REAL (portão de publicação, AC-095)" : "bloqueado (CI)"}; identificador de teste ${TEST_ID}`);
    await scenarios(browser, sites);
  } finally {
    await browser.close();
    tech.server.close();
    games.server.close();
    if (!process.argv.includes("--keep")) rmSync(out, { recursive: true, force: true });
  }
  let failed = 0;
  for (const r of results) {
    console.log(`[${r.ok ? " ok " : "FALHA"}] ${r.name}${r.ok ? "" : ` — ${r.detail}`}`);
    if (!r.ok) failed += 1;
  }
  console.log(`\n${results.length - failed} ok, ${failed} com falha.`);
  if (failed) process.exit(1);
}

main().catch((e) => { console.error(e); process.exit(1); });

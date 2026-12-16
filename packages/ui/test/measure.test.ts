import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanUrl, deleteGaCookies, start, stripLinkerParam } from "../src/consent/measure.js";
import { CONSENT_KEY } from "../src/consent/state.js";

const NOW = Date.UTC(2026, 11, 16);
const ID = "G-ABCDE12345";

type Listener = (e?: any) => void;
function button() {
  const l: Listener[] = [];
  return { hidden: true, focused: false, addEventListener: (_: string, f: Listener) => void l.push(f), click: () => l.forEach((f) => f()), focus() { this.focused = true; } };
}

function setup(opts: { cookie?: string; stored?: unknown; href?: string; id?: string | null; version?: number; referrer?: string; storageThrows?: boolean; withBanner?: boolean } = {}) {
  const log: string[] = [];
  const jar = new Map<string, string>();
  for (const part of (opts.cookie ?? "").split(";").filter(Boolean)) { const [k, v] = part.trim().split("="); jar.set(k, v ?? ""); }
  const accept = button(), refuse = button(), opener = button();
  const banner = {
    hidden: true,
    dataset: { msgGranted: "Aceito", msgDenied: "Recusado" } as Record<string, string>,
    contains: (el: unknown) => el === accept || el === refuse,
    querySelector: (s: string) => (s === "[data-consent-accept]" ? accept : s === "[data-consent-refuse]" ? refuse : null),
  };
  const status = { textContent: "" };
  const meta = { dataset: { consentVersion: String(opts.version ?? 1), linker: "a.test,b.test", site: "games" }, getAttribute: () => (opts.id === undefined ? ID : opts.id) };
  const listeners: Record<string, Listener[]> = {};
  const classes = new Set<string>();
  const appended: any[] = [];
  const doc: any = {
    readyState: "complete",
    referrer: opts.referrer ?? "",
    activeElement: null,
    documentElement: { lang: "pt-BR", classList: { add: (c: string) => classes.add(c), remove: (c: string) => classes.delete(c) } },
    head: { appendChild: (s: any) => { log.push("inject"); appended.push(s); } },
    createElement: () => ({}),
    get cookie() { return [...jar].map(([k, v]) => `${k}=${v}`).join("; "); },
    set cookie(value: string) {
      const [pair, ...attrs] = value.split(";").map((p) => p.trim());
      const [k, v] = pair.split("=");
      if (attrs.some((a) => a === "Max-Age=0")) { jar.delete(k); log.push(`cookie-delete:${k}`); } else jar.set(k, v ?? "");
    },
    querySelector: (s: string) => (s === 'meta[name="marcic-ga"]' ? (opts.id === null ? null : meta) : s === "[data-consent-banner]" ? (opts.withBanner === false ? null : banner) : s === "[data-consent-status]" ? status : null),
    querySelectorAll: (s: string) => (s === "[data-consent-open]" ? [opener] : []),
    addEventListener: (t: string, f: Listener) => void (listeners[t] ||= []).push(f),
  };
  const store = new Map<string, string>();
  if (opts.stored !== undefined) store.set(CONSENT_KEY, JSON.stringify(opts.stored));
  const storage = opts.storageThrows
    ? { getItem() { throw new Error("x"); }, setItem() { throw new Error("x"); } }
    : { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) };
  const url = new URL(opts.href ?? "https://games.test/picoorb/?utm_source=qr&x=1#top");
  const win: any = {
    location: { get href() { return url.href; } },
    history: { state: null, replaceState: (_s: unknown, _t: string, u: string) => { log.push(`replace:${u}`); const n = new URL(u, url); url.search = n.search; url.hash = n.hash; } },
    requestIdleCallback: (f: () => void) => f(),
    addEventListener: () => {},
    dataLayer: undefined as any,
  };
  const origPush = Array.prototype.push;
  const control = start({ win, doc, storage, now: NOW });
  // registra a ordem das chamadas ao gtag a partir do dataLayer
  const layer = (win.dataLayer ?? []).map((a: any) => [...a]);
  return { win, doc, control, layer, log, jar, accept, refuse, opener, banner, status, store, listeners, classes, appended, origPush };
}

test("sem identificador configurado, nada roda: sem gtag, sem script, sem faixa (AC-091)", () => {
  const s = setup({ id: null });
  assert.equal(s.control, null);
  assert.equal(s.win.dataLayer, undefined);
  assert.equal(s.appended.length, 0);
  assert.equal(setup({ id: "G-invalido" }).control, null);
  assert.equal(setup({ id: "UA-123" }).control, null);
});

test("estado inicial: consentimento negado vem ANTES do gtag.js e a faixa aparece (AC-061, ADR-0009)", () => {
  const s = setup();
  assert.deepEqual(s.layer[0], ["consent", "default", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" }]);
  assert.equal(s.layer[1][0], "js");
  assert.deepEqual(s.layer[2], ["set", { site: "games", language: "pt-BR" }]);
  assert.equal(s.layer[3][0], "config");
  assert.equal(s.layer[3][1], ID);
  assert.deepEqual(s.log, ["inject"].filter(() => true));
  assert.equal(s.appended[0].src, `https://www.googletagmanager.com/gtag/js?id=${ID}`);
  assert.equal(s.appended[0].async, true);
  assert.equal(s.banner.hidden, false);
  assert.ok(s.classes.has("has-consent-banner"));
  assert.equal(s.opener.hidden, false);
});

test("o endereço e a origem enviados têm só origem, caminho e utm_* (AC-094)", () => {
  const s = setup({ referrer: "https://r.test/a/b?q=segredo&utm_medium=m#frag" });
  const cfg = s.layer[3][2];
  assert.equal(cfg.page_location, "https://games.test/picoorb/?utm_source=qr");
  assert.equal(cfg.page_referrer, "https://r.test/a/b?utm_medium=m");
  assert.equal("linker" in cfg, false, "sem consentimento o linker não é configurado (ADR-0011)");
  assert.equal(cleanUrl("https://x.test/p?a=1&utm_campaign=c&_gl=abc#h", "https://x.test"), "https://x.test/p?utm_campaign=c");
});

test("escolha concedida: só analytics_storage vira concedido e o linker entra (AC-089)", () => {
  const s = setup({ stored: { v: 1, c: "granted", t: NOW } });
  assert.equal(s.layer[0][2].analytics_storage, "granted");
  assert.equal(s.layer[0][2].ad_storage, "denied");
  assert.deepEqual(s.layer[3][2].linker, { domains: ["a.test", "b.test"], accept_incoming: true });
  assert.equal(s.banner.hidden, true, "a faixa não volta enquanto a escolha vale");
});

test("sem concessão, os cookies _ga e _ga_<ID> são apagados em todo carregamento (AC-063, AC-088, AC-092)", () => {
  const cookie = "_ga=GA1.1.1; _ga_ABCDE12345=GS2.1; outro=1";
  for (const stored of [undefined, { v: 1, c: "denied", t: NOW }, { v: 0, c: "granted", t: NOW }, { v: 1, c: "granted", t: NOW - 400 * 86400000 }]) {
    const s = setup({ cookie, stored });
    assert.equal(s.jar.has("_ga"), false, JSON.stringify(stored));
    assert.equal(s.jar.has("_ga_ABCDE12345"), false);
    assert.equal(s.jar.get("outro"), "1", "cookies de outros donos ficam");
  }
  const kept = setup({ cookie, stored: { v: 1, c: "granted", t: NOW } });
  assert.equal(kept.jar.has("_ga"), true);
});

test("escolha vencida ou de versão antiga: a faixa volta e o consentimento começa negado (AC-085)", () => {
  const s = setup({ stored: { v: 1, c: "granted", t: NOW - 400 * 86400000 } });
  assert.equal(s.layer[0][2].analytics_storage, "denied");
  assert.equal(s.banner.hidden, false);
  assert.equal(setup({ stored: { v: 1, c: "granted", t: NOW }, version: 2 }).banner.hidden, false);
});

test("localStorage que lança erro = negado, sem quebrar a página", () => {
  const s = setup({ storageThrows: true, cookie: "_ga=1" });
  assert.equal(s.layer[0][2].analytics_storage, "denied");
  assert.equal(s.jar.has("_ga"), false);
  s.accept.click();
  assert.equal(s.control!.getChoice(), "granted", "vale nesta página mesmo sem gravar");
});

test("_gl sai da URL quando não há consentimento e fica quando há (AC-093)", () => {
  const denied = setup({ href: "https://games.test/p/?_gl=1*abc&utm_source=qr" });
  assert.deepEqual(denied.log.filter((l) => l.startsWith("replace")), ["replace:/p/?utm_source=qr"]);
  assert.ok(!denied.layer[3][2].page_location.includes("_gl"));
  const granted = setup({ href: "https://games.test/p/?_gl=1*abc", stored: { v: 1, c: "granted", t: NOW } });
  assert.deepEqual(granted.log.filter((l) => l.startsWith("replace")), []);
  const win: any = { location: { href: "https://x.test/p" }, history: { replaceState() { throw new Error("não devia"); }, state: null } };
  assert.equal(stripLinkerParam(win), false);
});

test("Aceitar: grava a escolha, concede só analytics_storage, esconde a faixa e anuncia (AC-062)", () => {
  const s = setup();
  s.accept.click();
  assert.deepEqual(JSON.parse(s.store.get(CONSENT_KEY)!), { v: 1, c: "granted", t: NOW });
  const update = [...s.win.dataLayer].map((a: any) => [...a]).filter((a: any[]) => a[1] === "update").at(-1);
  assert.deepEqual(update, ["consent", "update", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" }]);
  assert.equal(s.banner.hidden, true);
  assert.equal(s.status.textContent, "Aceito");
  assert.ok(!s.classes.has("has-consent-banner"));
});

test("Recusar: grava, nega e apaga cookies; a faixa não volta (AC-063)", () => {
  const s = setup({ cookie: "_ga=1" });
  s.refuse.click();
  assert.equal(JSON.parse(s.store.get(CONSENT_KEY)!).c, "denied");
  assert.equal(s.status.textContent, "Recusado");
  assert.equal(s.banner.hidden, true);
});

test("revogar: o Google fica sabendo que é negado ANTES de os cookies saírem (AC-064)", () => {
  const order: string[] = [];
  const s = setup({ cookie: "_ga=GA1.1.1; _ga_ABCDE12345=GS2", stored: { v: 1, c: "granted", t: NOW } });
  const realPush = s.win.dataLayer.push.bind(s.win.dataLayer);
  s.win.dataLayer.push = (a: any) => { order.push(`gtag:${[...a].slice(0, 2).join(":")}`); return realPush(a); };
  const origLog = s.log.push.bind(s.log);
  s.log.push = (...a: string[]) => { order.push(...a); return origLog(...a); };
  s.opener.click();
  assert.equal(s.banner.hidden, false, "o controle do rodapé reabre a escolha");
  assert.equal(s.accept.focused, true);
  s.refuse.click();
  const iUpdate = order.indexOf("gtag:consent:update");
  const iDelete = order.findIndex((o) => o.startsWith("cookie-delete"));
  assert.ok(iUpdate >= 0 && iDelete > iUpdate, order.join(" | "));
  assert.equal(s.jar.size, 0);
});

test("Esc fecha a faixa só quando já existe uma escolha (não prende nem some com a pergunta)", () => {
  const s = setup();
  s.listeners.keydown![0]({ key: "Escape" });
  assert.equal(s.banner.hidden, false);
  s.accept.click();
  s.opener.click();
  s.listeners.keydown![0]({ key: "Escape" });
  assert.equal(s.banner.hidden, true);
});

test("eventos da lista só saem com consentimento concedido; antes, nada (FR-078)", () => {
  const s = setup();
  const sent = () => [...s.win.dataLayer].map((a: any) => [...a]).filter((a: any[]) => a[0] === "event");
  assert.equal(sent().length, 0);
  const click = s.listeners.click![0];
  const el = { tagName: "A", dataset: { track: "store_click", trackStore: "ios", trackPlacement: "hero" } };
  click({ target: { closest: () => el } });
  assert.equal(sent().length, 0, "sem consentimento não há evento de clique");
  s.accept.click();
  click({ target: { closest: () => el } });
  assert.deepEqual(sent(), [["event", "store_click", { store: "ios", placement: "hero" }]]);
});

test("cookies: só os nomes _ga e _ga_* são apagados, host-only e path=/", () => {
  const written: string[] = [];
  const doc: any = { get cookie() { return "_ga=1; _gat=2; _ga_XYZ=3; _gac=4; sessao=9"; }, set cookie(v: string) { written.push(v); } };
  deleteGaCookies(doc);
  assert.deepEqual(written.map((w) => w.split("=")[0]), ["_ga", "_ga_XYZ"]);
  assert.ok(written.every((w) => w.includes("path=/") && !w.includes("domain") && w.includes("Max-Age=0")));
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { CONSENT_KEY, MAX_AGE_MS, parseChoice, readChoice, writeChoice } from "../src/consent/state.js";
import { EVENTS, sanitizeEvent } from "../src/analytics/events.js";
import { configFor, consentFor, installShim, sendEvent } from "../src/analytics/ga4.js";
import { eventFromElement } from "../src/analytics/track.js";

const NOW = Date.UTC(2026, 11, 16);
const V = 1;
const raw = (c: string, t = NOW, v = V) => JSON.stringify({ v, c, t });

test("escolha válida, negada ou concedida, é lida (AC-063)", () => {
  assert.equal(parseChoice(raw("granted"), V, NOW), "granted");
  assert.equal(parseChoice(raw("denied"), V, NOW), "denied");
});

test("escolha vencida, de outra versão do texto ou inválida vale como sem escolha (AC-085, AC-092)", () => {
  assert.equal(parseChoice(raw("granted", NOW - MAX_AGE_MS - 1), V, NOW), null);
  assert.equal(parseChoice(raw("granted", NOW - MAX_AGE_MS), V, NOW), "granted");
  assert.equal(parseChoice(raw("granted", NOW, 0), V, NOW), null);
  assert.equal(parseChoice(raw("maybe"), V, NOW), null);
  assert.equal(parseChoice(raw("granted", NOW + 3 * 86400000), V, NOW), null);
  for (const bad of [null, undefined, "", "{", "[]", "null", "7", JSON.stringify({ v: V, c: "granted" }), JSON.stringify({ v: V, c: "granted", t: "x" })]) {
    assert.equal(parseChoice(bad as string, V, NOW), null, String(bad));
  }
});

test("storage indisponível ou que lança erro = sem escolha, e gravar falha sem quebrar (ADR-0009, decisão 7)", () => {
  const throwing = { getItem() { throw new Error("bloqueado"); }, setItem() { throw new Error("bloqueado"); } };
  assert.equal(readChoice(throwing, V, NOW), null);
  assert.equal(readChoice(null, V, NOW), null);
  assert.equal(writeChoice(throwing, "granted", V, NOW), false);
  assert.equal(writeChoice(null, "granted", V, NOW), false);
  assert.equal(writeChoice({ setItem() {} }, "maybe", V, NOW), false);
});

test("grava só a chave marcic-consent com { v, c, t }", () => {
  const data = new Map<string, string>();
  const storage = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
  assert.equal(writeChoice(storage, "denied", V, NOW), true);
  assert.deepEqual([...data.keys()], [CONSENT_KEY]);
  assert.deepEqual(JSON.parse(data.get(CONSENT_KEY) as string), { v: V, c: "denied", t: NOW });
  assert.equal(readChoice(storage, V, NOW), "denied");
});

test("o padrão é tudo negado e só analytics_storage pode virar concedido (AC-061, ADR-0009)", () => {
  assert.deepEqual(consentFor(null), { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
  assert.deepEqual(consentFor("denied"), consentFor(null));
  assert.deepEqual(consentFor("granted"), { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
});

test("o shim empurra o objeto `arguments`, não um array (o gtag.js ignoraria o array)", () => {
  const win: any = {};
  const gtag = installShim(win);
  gtag("consent", "default", { analytics_storage: "denied" });
  assert.equal(Object.prototype.toString.call(win.dataLayer[0]), "[object Arguments]");
  assert.deepEqual([...win.dataLayer[0]], ["consent", "default", { analytics_storage: "denied" }]);
  const again = installShim(win);
  assert.equal(win.dataLayer.length, 1, "não zera um dataLayer que já existe");
  assert.equal(typeof again, "function");
});

test("configuração do fluxo: cookie só do endereço, sinais do Google desligados, sem url_passthrough (AC-089, AC-093)", () => {
  const c: any = configFor({ pageLocation: "https://x.test/", pageReferrer: "", linkerDomains: [] });
  assert.equal(c.cookie_domain, "none");
  assert.equal(c.cookie_flags, "SameSite=Lax;Secure");
  assert.equal(c.cookie_expires, 15552000);
  assert.equal(c.allow_google_signals, false);
  assert.equal(c.allow_ad_personalization_signals, false);
  assert.equal("url_passthrough" in c, false);
  assert.equal("linker" in c, false);
  assert.equal("page_referrer" in c, false);
  const linked: any = configFor({ pageLocation: "https://x.test/", pageReferrer: "https://r.test/", linkerDomains: ["a.test", "b.test"] });
  assert.deepEqual(linked.linker, { domains: ["a.test", "b.test"], accept_incoming: true });
  assert.equal(linked.page_referrer, "https://r.test/");
});

test("só os eventos da lista passam, com os parâmetros da lista (AC-067, AC-094)", () => {
  assert.equal(sanitizeEvent("scroll", {}), null);
  assert.equal(sanitizeEvent("file_download", { file: "a.pdf" }), null);
  assert.equal(sanitizeEvent("__proto__", {}), null);
  assert.equal(sanitizeEvent("constructor", {}), null);
  assert.deepEqual(sanitizeEvent("store_click", { store: "ios", placement: "hero", extra: "x" }), { name: "store_click", params: { store: "ios", placement: "hero" } });
  assert.deepEqual(sanitizeEvent("diagnostic_submit", { service: "apps", stage: "new", mode: "briefing", extra: "bad" }), { name: "diagnostic_submit", params: { service: "apps", stage: "new", mode: "briefing" } });
  assert.equal(Object.keys(EVENTS).length, 10);
});

test("nenhum dado pessoal vira parâmetro: e-mail, espaço e texto longo são descartados (FR-078)", () => {
  const e = sanitizeEvent("contact_click", { service: "carlos@marcic.tech" });
  assert.deepEqual(e, { name: "contact_click", params: {} });
  assert.deepEqual(sanitizeEvent("contact_click", { service: "site e app" })?.params, {});
  assert.deepEqual(sanitizeEvent("contact_click", { service: "x".repeat(41) })?.params, {});
  assert.deepEqual(sanitizeEvent("contact_click", { service: "sites-e-apps" })?.params, { service: "sites-e-apps" });
});

test("sendEvent usa o gtag só para eventos válidos", () => {
  const calls: unknown[][] = [];
  const gtag = (...a: unknown[]) => void calls.push(a);
  assert.equal(sendEvent(gtag, "language_switch", { to: "en" }), true);
  assert.equal(sendEvent(gtag, "page_view", {}), false);
  assert.deepEqual(calls, [["event", "language_switch", { to: "en" }]]);
});

test("atributos data-track-* viram nome e parâmetros", () => {
  const el = { dataset: { track: "store_click", trackStore: "ios", trackPlacement: "hero", other: "x" } };
  assert.deepEqual(eventFromElement(el), { name: "store_click", params: { store: "ios", placement: "hero" } });
  assert.equal(eventFromElement({ dataset: {} }), null);
  assert.equal(eventFromElement(null), null);
});

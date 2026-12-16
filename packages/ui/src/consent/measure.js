// Medição e consentimento (ADR-0009, ADR-0011). Arquivo próprio, sem JavaScript em linha (CSP, ADR-0010).
// Ordem fixa: 1) consentimento padrão (tudo negado, ou a escolha guardada) → 2) configuração do gtag →
// 3) só então o gtag.js é injetado, depois de `load` e de ociosidade. Sem identificador configurado, nada disto roda.
import { readChoice, writeChoice } from "./state.js";
import { configFor, consentFor, installShim, sendEvent } from "../analytics/ga4.js";
import { bindTracking } from "../analytics/track.js";

const ID = /^G-[A-Z0-9]{6,12}$/;
const GA_COOKIE = /^_ga(_|$)/;

/** Origem, caminho e parâmetros utm_*: nada além disso sai para o Google (ADR-0009, decisão 7). */
export function cleanUrl(raw, base) {
  let url;
  try {
    url = new URL(raw, base);
  } catch {
    return "";
  }
  const kept = new URLSearchParams();
  for (const [key, value] of url.searchParams) if (key.startsWith("utm_")) kept.append(key, value);
  const query = kept.toString();
  return `${url.origin}${url.pathname}${query ? `?${query}` : ""}`;
}

/** Apaga os cookies de medição do próprio endereço (sem `domain`, `path=/`: do jeito que foram gravados). */
export function deleteGaCookies(doc) {
  const names = doc.cookie.split(";").map((part) => part.split("=")[0].trim());
  for (const name of names) {
    if (GA_COOKIE.test(name)) doc.cookie = `${name}=; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  }
}

/** Tira o `_gl` (ligação entre domínios) da URL antes de qualquer envio, quando não há consentimento. */
export function stripLinkerParam(win) {
  const url = new URL(win.location.href);
  if (!url.searchParams.has("_gl")) return false;
  url.searchParams.delete("_gl");
  win.history.replaceState(win.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  return true;
}

function afterLoadAndIdle(win, doc, fn) {
  const idle = () => (typeof win.requestIdleCallback === "function" ? win.requestIdleCallback(fn, { timeout: 3000 }) : win.setTimeout(fn, 1));
  if (doc.readyState === "complete") idle();
  else win.addEventListener("load", idle, { once: true });
}

function injectGtag(doc, id) {
  const script = doc.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  doc.head.appendChild(script);
}

/**
 * @param {{ win: any, doc: any, storage: any, now: number }} env
 * @returns {object | null} controle para testes; null quando a medição não está configurada.
 */
export function start(env) {
  const { win, doc, storage, now } = env;
  const meta = doc.querySelector('meta[name="marcic-ga"]');
  const id = meta ? meta.getAttribute("content") : null;
  if (!meta || !id || !ID.test(id)) return null;
  const version = Number(meta.dataset.consentVersion);
  const linkerDomains = (meta.dataset.linker || "").split(",").map((d) => d.trim()).filter(Boolean);

  let choice = readChoice(storage, version, now);
  const gtag = installShim(win);
  gtag("consent", "default", consentFor(choice));
  if (choice !== "granted") {
    deleteGaCookies(doc);
    stripLinkerParam(win);
  }
  gtag("js", new Date(now));
  gtag("set", { site: meta.dataset.site || "", language: doc.documentElement.lang || "" });
  gtag("config", id, configFor({
    pageLocation: cleanUrl(win.location.href, win.location.href),
    pageReferrer: doc.referrer ? cleanUrl(doc.referrer, win.location.href) : "",
    linkerDomains: choice === "granted" ? linkerDomains : [],
  }));
  afterLoadAndIdle(win, doc, () => injectGtag(doc, id));

  const send = (name, params) => (choice === "granted" ? sendEvent(gtag, name, params) : false);
  const tracking = bindTracking(doc, send);
  tracking.sendViews();

  const banner = doc.querySelector("[data-consent-banner]");
  const status = doc.querySelector("[data-consent-status]");
  const openers = [...doc.querySelectorAll("[data-consent-open]")];

  function showBanner(focus) {
    if (!banner) return;
    banner.hidden = false;
    doc.documentElement.classList.add("has-consent-banner");
    if (focus) {
      const first = banner.querySelector("[data-consent-accept]");
      if (first) first.focus();
    }
  }
  function hideBanner() {
    if (!banner) return;
    const hadFocus = banner.contains(doc.activeElement);
    banner.hidden = true;
    doc.documentElement.classList.remove("has-consent-banner");
    const opener = openers[0];
    if (hadFocus && opener) opener.focus();
  }
  function answer(next) {
    choice = next;
    writeChoice(storage, next, version, now);
    // Ordem importa ao revogar: primeiro o Google fica sabendo que é negado, depois os cookies saem.
    gtag("consent", "update", consentFor(next));
    if (next !== "granted") deleteGaCookies(doc);
    if (status && banner) status.textContent = banner.dataset[next === "granted" ? "msgGranted" : "msgDenied"] || "";
    hideBanner();
    tracking.sendViews();
  }

  for (const opener of openers) opener.hidden = false;
  if (banner) {
    const accept = banner.querySelector("[data-consent-accept]");
    const refuse = banner.querySelector("[data-consent-refuse]");
    if (accept) accept.addEventListener("click", () => answer("granted"));
    if (refuse) refuse.addEventListener("click", () => answer("denied"));
    for (const opener of openers) opener.addEventListener("click", () => showBanner(true));
    doc.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !banner.hidden && choice !== null) hideBanner();
    });
    if (choice === null) showBanner(false);
  }
  return { gtag, getChoice: () => choice };
}

if (typeof document !== "undefined" && typeof window !== "undefined") {
  let storage = null;
  try {
    storage = window.localStorage;
  } catch {
    storage = null;
  }
  start({ win: window, doc: document, storage, now: Date.now() });
}

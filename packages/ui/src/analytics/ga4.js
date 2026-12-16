// Único ponto que fala com o `gtag` do Google (ADR-0009). Trocar de fornecedor é trocar este arquivo.
import { sanitizeEvent } from "./events.js";

/**
 * O gtag.js só entende o objeto `arguments` empurrado no dataLayer: um array de `...args` seria ignorado
 * em silêncio e o consentimento padrão se perderia. Por isso a função é escrita assim, de propósito.
 */
export function installShim(win) {
  win.dataLayer = win.dataLayer || [];
  win.gtag = function gtag() {
    win.dataLayer.push(arguments);
  };
  return win.gtag;
}

/** Só `analytics_storage` pode ser concedido. Os três de anúncio nunca (ADR-0009, decisão 1). */
export function consentFor(choice) {
  return {
    analytics_storage: choice === "granted" ? "granted" : "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  };
}

export const COOKIE_MAX_AGE_SECONDS = 15552000; // 180 dias

/** Configuração do fluxo de dados. `linkerDomains` só é passado quando há consentimento concedido. */
export function configFor({ pageLocation, pageReferrer, linkerDomains }) {
  const config = {
    cookie_domain: "none",
    cookie_flags: "SameSite=Lax;Secure",
    cookie_expires: COOKIE_MAX_AGE_SECONDS,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    send_page_view: true,
    page_location: pageLocation,
  };
  if (pageReferrer) config.page_referrer = pageReferrer;
  if (linkerDomains && linkerDomains.length > 0) config.linker = { domains: linkerDomains, accept_incoming: true };
  return config;
}

/** Envia um evento da lista fechada; qualquer outro é descartado. */
export function sendEvent(gtag, name, params) {
  const event = sanitizeEvent(name, params);
  if (!event) return false;
  gtag("event", event.name, event.params);
  return true;
}

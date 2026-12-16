// Mede cliques por atributos `data-track` (sem JavaScript em linha, CSP do ADR-0010).
//   <a data-track="store_click" data-track-store="ios" data-track-placement="hero">
// Os parâmetros são os atributos `data-track-*` (o prefixo sai): `data-track-to="en"` vira { to: "en" }.

/** @returns {{ name: string, params: Record<string, string> } | null} */
export function eventFromElement(el) {
  const name = el && el.dataset ? el.dataset.track : undefined;
  if (!name) return null;
  const params = {};
  for (const [key, value] of Object.entries(el.dataset)) {
    if (key.length > 5 && key.startsWith("track")) {
      const param = key.charAt(5).toLowerCase() + key.slice(6);
      params[param] = value;
    }
  }
  return { name, params };
}

/**
 * Liga os ouvintes. `send(name, params)` decide se envia (só com consentimento concedido) e devolve true se enviou.
 * - clique: sobe pela árvore até o primeiro `[data-track]`;
 * - `[data-track-view]`: evento de visualização, uma vez por página (só conta como enviado se `send` devolver true);
 * - `play` de um vídeo com `data-track`: só a primeira reprodução de cada vídeo.
 */
export function bindTracking(doc, send) {
  doc.addEventListener("click", (e) => {
    const target = e.target && e.target.closest ? e.target.closest("[data-track]") : null;
    if (!target || target.tagName === "VIDEO") return;
    const event = eventFromElement(target);
    if (event) send(event.name, event.params);
  });
  const started = new WeakSet();
  doc.addEventListener(
    "play",
    (e) => {
      const el = e.target;
      if (!el || el.tagName !== "VIDEO" || !el.dataset || !el.dataset.track || started.has(el)) return;
      started.add(el);
      const event = eventFromElement(el);
      if (event) send(event.name, event.params);
    },
    true,
  );
  return {
    /** Visualizações da página; chamar de novo depois de uma resposta de consentimento não repete as já enviadas. */
    sendViews() {
      for (const el of doc.querySelectorAll("[data-track-view]")) {
        if (el.dataset.trackViewSent) continue;
        if (send(el.dataset.trackView, {})) el.dataset.trackViewSent = "1";
      }
    },
  };
}

import type { SiteConfig } from "@marcic/ui/config.ts";

export const site: SiteConfig = {
  id: "tech",
  name: "Marcic Tech",
  origin: "https://marcic.tech",
  email: "carlos@marcic.tech",
  nav: [{ path: "/#contato", label: { "pt-BR": "Contato", en: "Contact", es: "Contacto" } }],
  copyrightYear: 2026,
  legalOwner: "Marcic Tech",
  // razaoSocial, cnpj e social entram quando o proprietário informar (FR-009, FR-010).
};

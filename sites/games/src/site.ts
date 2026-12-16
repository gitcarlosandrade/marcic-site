import type { SiteConfig } from "@marcic/ui/config.ts";

export const site: SiteConfig = {
  id: "games",
  name: "Marcic Games",
  origin: "https://games.marcic.tech",
  email: "carlos@marcic.tech",
  nav: [{ path: "/#contato", label: { "pt-BR": "Contato", en: "Contact", es: "Contacto" } }],
  copyrightYear: 2026,
  legalOwner: "Marcic Games",
  studioOf: { name: "Marcic Tech", href: "https://marcic.tech/" },
};

import type { SiteConfig } from "@marcic/ui/config.ts";
import headingFont from "@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2?url";
import bodyFont from "@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2?url";

export const site: SiteConfig = {
  id: "tech",
  name: "Marcic Tech",
  origin: "https://marcic.tech",
  email: "carlos@marcic.tech",
  nav: [{ path: "/#contato", label: { "pt-BR": "Contato", en: "Contact", es: "Contacto" } }],
  preloadFonts: [headingFont, bodyFont],
  copyrightYear: 2026,
  legalOwner: "Marcic Tech",
  // razaoSocial, cnpj e social entram quando o proprietário informar (FR-009, FR-010).
};

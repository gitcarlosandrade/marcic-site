import releaseMode from "../../../shared/release-mode.json";
import measurement from "../../../shared/measurement.json";
import { measurementOf } from "@marcic/ui/lib/measurement.ts";
import type { SiteConfig } from "@marcic/ui/config.ts";
import headingFont from "@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2?url";
import headingItalic from "@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2?url";
import bodyFont from "@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2?url";

export const site: SiteConfig = {
  id: "tech",
  name: "Marcic Tech",
  origin: "https://marcic.tech",
  email: "carlos@marcic.tech",
  whatsapp: "5511974344993",
  nav: [
    { path: "/#servicos", label: { "pt-BR": "Serviços", en: "Services", es: "Servicios" } },
    { path: "/#produtos", label: { "pt-BR": "Produtos", en: "Products", es: "Productos" } },
    { path: "/#contato", label: { "pt-BR": "Contato", en: "Contact", es: "Contacto" } },
  ],
  preloadFonts: [headingFont, headingItalic, bodyFont],
  symbol: "a",
  scrollProgress: true,
  noindex: releaseMode.mode === "evaluation",
  ...measurementOf(measurement, releaseMode.mode, process.env["MARCIC_MEASUREMENT_ID"]),
  copyrightYear: 2026,
  legalOwner: "Marcic Tech",
  // razaoSocial, cnpj e social entram quando o proprietário informar (FR-009, FR-010).
};

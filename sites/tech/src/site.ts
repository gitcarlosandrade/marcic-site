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
    { path: "/#processo", label: { "pt-BR": "Processo", en: "Process", es: "Proceso" } },
    { path: "/#produtos", label: { "pt-BR": "Caso", en: "Case", es: "Caso" } },
    { path: "/#contato", label: { "pt-BR": "Contato", en: "Contact", es: "Contacto" } },
  ],
  headerCta: {
    path: "/#diagnostico",
    label: { "pt-BR": "Diagnóstico gratuito", en: "Free assessment", es: "Diagnóstico gratis" },
  },
  stickyHeader: true,
  compactLang: true,
  preloadFonts: [headingFont, headingItalic, bodyFont],
  symbol: "a",
  scrollProgress: false,
  noindex: releaseMode.mode === "evaluation",
  ...measurementOf(measurement, releaseMode.mode, process.env["MARCIC_MEASUREMENT_ID"]),
  ...(process.env["MARCIC_LEAD_ENDPOINT"]?.trim() ? { leadEndpoint: process.env["MARCIC_LEAD_ENDPOINT"].trim() } : {}),
  copyrightYear: 2026,
  legalOwner: "Marcic Tech",
  foundingYear: "2014",
  areaServed: "Brasil",
  footerTagline: {
    "pt-BR": "Aplicativos, sites, sistemas online e modernização de sistemas para empresas.",
    en: "Custom mobile apps, websites, online systems and legacy system replacement.",
    es: "Aplicaciones, sitios web, sistemas en línea y modernización de sistemas para empresas.",
  },
  footerServices: [
    { slug: "aplicativos", label: { "pt-BR": "Aplicativos para celular", en: "Mobile apps", es: "Aplicaciones para celular" } },
    { slug: "sites", label: { "pt-BR": "Sites para empresas", en: "Business websites", es: "Sitios web" } },
    { slug: "sistemas-online", label: { "pt-BR": "Sistemas online", en: "Online systems", es: "Sistemas en línea" } },
    { slug: "troca-de-sistemas", label: { "pt-BR": "Troca de sistemas antigos", en: "Replacing old systems", es: "Reemplazo de sistemas" } },
  ],
  footerCase: {
    path: "/casos/picoorb/",
    label: { "pt-BR": "Caso PicoOrb", en: "PicoOrb case", es: "Caso PicoOrb" },
  },
  gamesLink: {
    url: "https://games.marcic.tech",
    label: { "pt-BR": "Marcic Games", en: "Marcic Games", es: "Marcic Games" },
  },
  // razaoSocial, cnpj e social entram quando o proprietário informar (FR-009, FR-010).
};

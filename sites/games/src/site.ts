import releaseMode from "../../../shared/release-mode.json";
import measurement from "../../../shared/measurement.json";
import { measurementOf } from "@marcic/ui/lib/measurement.ts";
import type { SiteConfig } from "@marcic/ui/config.ts";
import headingFont from "@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2?url";
import bodyFont from "@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2?url";

export const site: SiteConfig = {
  id: "games",
  name: "Marcic Games",
  origin: "https://games.marcic.tech",
  email: "carlos@marcic.tech",
  whatsapp: "5511974344993",
  nav: [
    { path: "/picoorb/", label: { "pt-BR": "PicoOrb", en: "PicoOrb", es: "PicoOrb" } },
    { path: "/#estudio", label: { "pt-BR": "O Estúdio", en: "Studio", es: "Estudio" } },
    { path: "/#contato", label: { "pt-BR": "Contato", en: "Contact", es: "Contacto" } },
  ],
  compactLang: true,
  preloadFonts: [headingFont, bodyFont],
  symbol: "a",
  noindex: releaseMode.mode === "evaluation",
  ...measurementOf(measurement, releaseMode.mode, process.env["MARCIC_MEASUREMENT_ID"]),
  copyrightYear: 2026,
  legalOwner: "Marcic Games",
  studioOf: { name: "Marcic Tech", href: "https://marcic.tech/" },
};

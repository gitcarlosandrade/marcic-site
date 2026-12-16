import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://games.marcic.tech",
  integrations: [sitemap({ i18n: { defaultLocale: "pt-BR", locales: { "pt-BR": "pt-BR", en: "en", es: "es" } } })],
  build: { inlineStylesheets: "never" },
  vite: { build: { assetsInlineLimit: 0 } },
  trailingSlash: "always",
});

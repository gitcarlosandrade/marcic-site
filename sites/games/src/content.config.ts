import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { downloadSchema, gamesHomeSchema, gameSchema, pressSchema, privacySchema } from "@marcic/ui/content/schema.ts";

// Um arquivo YAML por idioma: `src/content/<coleção>/<idioma>/<nome>.yaml` (ids como "pt-br/home").
export const collections = {
  home: defineCollection({ loader: glob({ pattern: "**/*.yaml", base: "./src/content/home" }), schema: gamesHomeSchema }),
  picoorb: defineCollection({ loader: glob({ pattern: "**/*.yaml", base: "./src/content/picoorb" }), schema: gameSchema }),
  download: defineCollection({ loader: glob({ pattern: "**/*.yaml", base: "./src/content/download" }), schema: downloadSchema }),
  press: defineCollection({ loader: glob({ pattern: "**/*.yaml", base: "./src/content/press" }), schema: pressSchema }),
  privacy: defineCollection({ loader: glob({ pattern: "**/*.yaml", base: "./src/content/privacy" }), schema: privacySchema }),
};

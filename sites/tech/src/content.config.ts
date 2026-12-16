import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { techHomeSchema, privacySchema } from "@marcic/ui/content/schema.ts";

// Um arquivo YAML por idioma: `src/content/<coleção>/<idioma>/<nome>.yaml` (ids como "pt-br/home").
export const collections = {
  home: defineCollection({ loader: glob({ pattern: "**/*.yaml", base: "./src/content/home" }), schema: techHomeSchema }),
  privacy: defineCollection({ loader: glob({ pattern: "**/*.yaml", base: "./src/content/privacy" }), schema: privacySchema }),
};

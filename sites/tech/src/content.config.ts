import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { techHomeSchema, privacySchema, serviceSchema, caseSchema } from "@marcic/ui/content/schema.ts";

// Um arquivo YAML por idioma: `src/content/<coleção>/<idioma>/<nome>.yaml` (ids como "pt-br/home").
export const collections = {
  home: defineCollection({ loader: glob({ pattern: "**/*.yaml", base: "./src/content/home" }), schema: techHomeSchema }),
  services: defineCollection({ loader: glob({ pattern: "**/*.yaml", base: "./src/content/services" }), schema: serviceSchema }),
  cases: defineCollection({ loader: glob({ pattern: "**/*.yaml", base: "./src/content/cases" }), schema: caseSchema }),
  privacy: defineCollection({ loader: glob({ pattern: "**/*.yaml", base: "./src/content/privacy" }), schema: privacySchema }),
};

import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { pageSchema } from "@marcic/ui/content/schema.ts";

// Um arquivo YAML por idioma e por página: `src/content/pages/<idioma>/<página>.yaml`.
export const collections = {
  pages: defineCollection({ loader: glob({ pattern: "**/*.yaml", base: "./src/content/pages" }), schema: pageSchema }),
};

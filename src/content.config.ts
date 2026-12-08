import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const corpus = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/corpus" }),
  schema: z.object({
    obra: z.enum(["codex", "digesto", "instituciones", "novelas"]),
    libro: z.string(),
    lang: z.enum(["es", "la", "en"]),
    estado: z.enum(["original", "scott", "automatica"]),
    fuente: z.object({
      edicion: z.string(),
      url: z.string().url(),
      nota: z.string().optional(),
    }),
    titulo_libro: z.string(),
    titulos: z.array(
      z.object({
        id: z.string(),
        rubrica: z.string().nullable(),
        sin_texto: z.boolean().optional(),
        bloque: z.boolean().optional(),
        parrafos: z.array(z.string()).optional(),
        fragmentos: z.array(
          z.object({
            id: z.string(),
            inscriptio: z.string().optional(),
            marcador: z.boolean().optional(),
            parrafos: z.array(z.string()),
          }),
        ),
      }),
    ),
  }),
});
export const collections = { corpus };

import { getCollection } from "astro:content";
import { bookSlugs, type Obra } from "../i18n/routes";
import type { Lang } from "../i18n/ui";
export async function corpusBooks() {
  const entries = await getCollection("corpus");
  const keys = [
    ...new Set(entries.map((e) => e.data.obra + "/" + e.data.libro)),
  ];
  return keys
    .map((key) => {
      const [obra, libro] = key.split("/") as [Obra, string];
      const variants = Object.fromEntries(
        entries
          .filter((e) => e.data.obra === obra && e.data.libro === libro)
          .map((e) => [e.data.lang, e.data]),
      ) as Partial<Record<Lang, (typeof entries)[number]["data"]>>;
      return { obra, libro, variants };
    })
    .sort(
      (a, b) =>
        a.obra.localeCompare(b.obra) ||
        bookSlugs[a.obra].indexOf(a.libro) - bookSlugs[b.obra].indexOf(b.libro),
    );
}

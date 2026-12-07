import { getCollection } from "astro:content";
import { bookSlugs, workPath, type Obra } from "../i18n/routes";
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

export type CorpusBook = Awaited<ReturnType<typeof corpusBooks>>[number];
export function corpusTextPages(books: CorpusBook[]) {
  return books.flatMap((book) => {
    const base = book.variants.la ?? Object.values(book.variants)[0]!;
    const direct = book.obra === "novelas" || !/^\d+$/.test(book.libro);
    if (direct) return [{ book, title: base.titulos[0], direct }];
    return base.titulos
      .filter((title) => !title.sin_texto && title.fragmentos.length > 0)
      .map((title) => ({ book, title, direct }));
  });
}
export function textPageHref(
  lang: Lang,
  page: ReturnType<typeof corpusTextPages>[number],
) {
  return workPath(
    lang,
    page.book.obra,
    page.book.libro,
    page.direct ? undefined : page.title.id.split(".").at(-1),
  );
}

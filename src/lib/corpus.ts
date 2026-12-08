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
    if (direct)
      return [{ book, title: base.titulos[0], direct, englishOnly: false }];
    return base.titulos
      .map((title) => {
        const englishOnly =
          !!title.sin_texto &&
          !!book.variants.en?.titulos.find(
            (en) =>
              en.id === title.id && (en.fragmentos.length > 0 || en.bloque),
          );
        return { book, title, direct, englishOnly };
      })
      .filter(
        ({ title, englishOnly }) =>
          (!title.sin_texto && title.fragmentos.length > 0) || englishOnly,
      );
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

export function displayFragments(
  latinTitle: any,
  translatedTitle: any,
  lang: Lang,
) {
  if (lang !== "en") return (translatedTitle ?? latinTitle).fragmentos;
  if (translatedTitle?.bloque) return [];
  const translated = new Map(
    (translatedTitle?.fragmentos ?? []).map((f: any) => [f.id, f]),
  );
  const baseIds = new Set(latinTitle.fragmentos.map((f: any) => f.id));
  return [
    ...latinTitle.fragmentos.map((f: any) => {
      const en = translated.get(f.id) as any;
      return en
        ? { ...en, textLang: "en" }
        : { ...f, textLang: "la", notTranslated: true };
    }),
    ...(translatedTitle?.fragmentos ?? [])
      .filter((f: any) => !baseIds.has(f.id))
      .map((f: any) => ({ ...f, textLang: "en" })),
  ];
}

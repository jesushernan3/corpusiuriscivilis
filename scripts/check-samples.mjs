import { readFile } from "node:fs/promises";
import * as cheerio from "cheerio";
const tests = [
  ["digesto", "2", "d-02.htm", "2.4.10"],
  ["digesto", "50", "d-50.htm", "50.17.1"],
  ["codex", "1", "CJ1.htm", "1.1.1"],
  ["instituciones", "1", "just1.gr.htm", "1.1"],
  ["novelas", "1", "Nov01.htm", "1.1"],
];
const clean = (s) => s.replace(/[\s\u00a0]+/g, " ").trim();
const words = (s) => clean(s).match(/[\p{L}\p{N}]+/gu) ?? [];
for (const [obra, libro, file, id] of tests) {
  const bytes = await readFile(".cache/grenoble/" + file);
  const $ = cheerio.load(
    bytes.toString(file.endsWith(".gr.htm") ? "utf8" : "latin1"),
  );
  const data = JSON.parse(
    await readFile(`src/content/corpus/${obra}/${libro}.la.json`, "utf8"),
  );
  const fragment = data.titulos
    .flatMap((t) => t.fragmentos)
    .find((f) => f.id === id);
  if (!fragment) throw new Error(`Falta ${id}`);
  let source = "";
  if (obra === "codex" || obra === "digesto") {
    const anchor = $("a[name]")
      .filter((_, a) => $(a).attr("name") === id)
      .first();
    const start = anchor.closest("p");
    let p = start.next("p");
    while (p.length) {
      const names = p
        .find("a[name]")
        .map((_, a) => $(a).attr("name"))
        .get();
      if (
        names.some(
          (n) =>
            (new RegExp(`^${libro}\\.\\d+\\.\\d+[a-z]?$`).test(n) &&
              n !== id) ||
            new RegExp(`^${libro}\\.\\d+$`).test(n),
        )
      )
        break;
      source += " " + p.text();
      p = p.next("p");
    }
  } else {
    const anchor = $("a[name]")
      .filter(
        (_, a) =>
          $(a).attr("name") === (obra === "instituciones" ? "1" : "1.1"),
      )
      .first();
    const heading = anchor.closest("td");
    let row = heading.parent();
    while ((row = row.next("tr")).length) {
      const td = row.find("td").first();
      if (
        td
          .find("a[name]")
          .toArray()
          .some(
            (a) =>
              $(a).attr("name") === (obra === "instituciones" ? "2" : "1.2"),
          )
      )
        break;
      if (td.find('div[align="justify"]').length) source += " " + td.text();
    }
  }
  const rendered = [fragment.inscriptio, ...fragment.parrafos]
    .filter(Boolean)
    .join(" ");
  const a = words(source),
    b = words(rendered);
  const first = a.findIndex((word, i) => word !== b[i]);
  const ok = first < 0 && a.length === b.length;
  console.log(
    `${obra} ${id}`,
    `fuente=${a.length}`,
    `JSON=${b.length}`,
    ok
      ? "OK"
      : `DIFIERE en ${first}: ${a.slice(first, first + 8)} / ${b.slice(first, first + 8)}`,
  );
  if (!ok) process.exitCode = 1;
}

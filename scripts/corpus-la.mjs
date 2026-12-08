import { readFile, mkdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";
import * as cheerio from "cheerio";

const BASE = "https://droitromain.univ-grenoble-alpes.fr/Corpus/";
const CACHE = ".cache/grenoble";
const OUT = "src/content/corpus";
const USER_AGENT =
  "CIC-corpus/1.0 (+https://github.com/jesushernan3/corpusiuriscivilis)";
const errors = [];
let lastRequest = 0;
const clean = (value) => value.replace(/[\s\u00a0]+/g, " ").trim();
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function source(name) {
  const path = join(CACHE, name);
  let bytes;
  if (existsSync(path)) bytes = await readFile(path);
  else {
    await pause(Math.max(0, 1050 - (Date.now() - lastRequest)));
    lastRequest = Date.now();
    const response = await fetch(new URL(name, BASE), {
      headers: { "User-Agent": USER_AGENT },
    });
    if (!response.ok) throw new Error(`${name}: HTTP ${response.status}`);
    bytes = Buffer.from(await response.arrayBuffer());
    await writeFile(path, bytes);
    console.log(`Descargado ${name} (${bytes.length} bytes)`);
  }
  const probe = bytes.subarray(0, 1000).toString("latin1");
  const encoding = /charset\s*=\s*["']?utf-?8/i.test(probe) ? "utf8" : "latin1";
  return cheerio.load(bytes.toString(encoding));
}

function links($, matcher) {
  const found = [];
  $("a[href]").each((_, element) => {
    const href = $(element).attr("href")?.split("#")[0];
    const label = clean($(element).text());
    const id = matcher(href, label);
    if (id && !found.some((entry) => entry.libro === id))
      found.push({ libro: id, file: href, label });
  });
  return found;
}

function credit($) {
  const text = clean($("body").text());
  const match = text.match(
    /(?:Text submitted by|Proofreading by)\s+(?:Dr\.\s+)?[A-Z][a-z]+\s+[A-Z][a-z]+/,
  );
  return match?.[0];
}

function titleIndex($, book) {
  const map = new Map();
  $('a[href^="#"]').each((_, element) => {
    const label = clean($(element).text());
    const match = label.match(new RegExp(`^(${book}\\.\\d+)\\.0\\.?\\s*(.*)$`));
    if (match) map.set(match[1], clean(match[2]));
  });
  return map;
}

function parseCodeDigest($, obra, book, report) {
  const index = titleIndex($, book);
  const singleTitle = obra === "digesto" && ["30", "31", "32"].includes(book);
  if (singleTitle) {
    const indexText = $('a[href="#1"]').first().text();
    const rubric = clean(
      indexText.replace(new RegExp(`^${book}\\.0\\.\\s*`), ""),
    );
    index.set(`${book}.0`, rubric);
  }
  const titles = [];
  const byId = new Map();
  let title;
  let fragment;
  if (singleTitle) {
    title = {
      id: `${book}.0`,
      rubrica: index.get(`${book}.0`) || null,
      fragmentos: [],
    };
    titles.push(title);
    byId.set(title.id, title);
  }
  $("p").each((_, element) => {
    const p = $(element);
    const anchors = p
      .find("a[name]")
      .map((__, a) => $(a).attr("name"))
      .get();
    const heading =
      anchors.find((name) => new RegExp(`^${book}\\.\\d+$`).test(name)) ??
      clean(p.text()).match(new RegExp(`^(${book}\\.\\d+)\\.0\\.`))?.[1];
    if (heading && !singleTitle) {
      const body = clean(p.text())
        .replace(
          new RegExp(`^${heading.replaceAll(".", "\\.")}\\.0\\.?\\s*`),
          "",
        )
        .trim();
      const rubricText = body || index.get(heading) || "";
      const rubrica = /^(?:\.{2,}|\(\.\.\))$/.test(
        rubricText.replace(/\s/g, ""),
      )
        ? null
        : rubricText || null;
      if (!body) report.fallbackRubricas.push(heading);
      title = { id: heading, rubrica, fragmentos: [] };
      titles.push(title);
      byId.set(heading, title);
      fragment = undefined;
      return;
    }
    const number = anchors.find((name) =>
      new RegExp(
        singleTitle
          ? `^${book}\\.\\d+[a-z]?$`
          : `^${book}\\.\\d+\\.\\d+[a-z]?$`,
      ).test(name),
    );
    if (number) {
      if (!title || (!singleTitle && !number.startsWith(title.id + ".")))
        errors.push(`${obra}/${book}: fragmento ${number} fuera de título`);
      fragment = { id: number, parrafos: [] };
      title?.fragmentos.push(fragment);
      const remainder = clean(p.text()).replace(
        new RegExp(`^${number.replaceAll(".", "\\.")}\\s*`),
        "",
      );
      if (remainder && /[\p{L}\p{N}]/u.test(remainder))
        fragment.parrafos.push(remainder);
      return;
    }
    if (!fragment) return;
    const value = clean(p.text());
    if (!value) return;
    if (
      obra === "digesto" &&
      !fragment.inscriptio &&
      fragment.parrafos.every((text) => /^\(\d+\)$/.test(text))
    ) {
      const italic = clean(p.find("i,em").first().text());
      if (
        italic === value ||
        (/\blibro\b/i.test(value) && value.length < 140 && !anchors.length)
      ) {
        fragment.inscriptio = value;
        return;
      }
    }
    fragment.parrafos.push(value);
  });
  for (const [id] of index)
    if (!byId.has(id))
      errors.push(`${obra}/${book}: título de índice sin cuerpo ${id}`);
  for (const item of titles) if (!item.fragmentos.length) item.sin_texto = true;
  return titles;
}

// Split one textual cell at numbered anchors. The source often puts several
// paragraphs in one <td>, so splitting at element boundaries would lose them.
function segments(element, marker) {
  const result = [];
  let active = null;
  const push = () => {
    if (active) {
      active.text = clean(active.text);
      result.push(active);
    }
  };
  const walk = (node) => {
    if (node.type === "tag" && node.name === "a" && node.attribs?.name) {
      const kind = marker(node.attribs.name);
      if (kind) {
        push();
        active = { name: node.attribs.name, kind, text: "" };
      }
    }
    if (node.type === "text") {
      if (active) active.text += node.data;
      return;
    }
    if (node.name === "br" && active) active.text += " ";
    for (const child of node.children || []) walk(child);
  };
  walk(element);
  push();
  return result;
}

function parseInstitutes($, book, report) {
  const index = new Map();
  $('a[href^="#"]').each((_, a) => {
    const href = $(a).attr("href");
    if (/^#\d+$/.test(href))
      index.set(`${book}.${Number(href.slice(1))}`, clean($(a).text()));
  });
  const titles = [];
  let current;
  $("td").each((_, td) => {
    const names = $(td)
      .find("a[name]")
      .map((__, a) => $(a).attr("name"))
      .get();
    const heading = names.find((name) => /^\d+$/.test(name));
    if (heading && index.has(`${book}.${heading}`)) {
      const id = `${book}.${heading}`;
      const raw = clean($(td).text());
      const body = raw.replace(/^TIT\.\s*\d+\s*/i, "");
      current = {
        id,
        rubrica: body || index.get(id),
        fragmentos: [{ id, parrafos: [] }],
      };
      if (!body) report.fallbackRubricas.push(id);
      titles.push(current);
      return;
    }
    if (!current) return;
    const parts = segments(td, (name) =>
      name.startsWith(current.id + ".") && /(?:\.pr\.|\.\d+[a-z]?)$/.test(name)
        ? "paragraph"
        : null,
    );
    for (const part of parts)
      if (part.text) current.fragmentos[0].parrafos.push(part.text);
    if (!parts.length && $(td).find('div[align="justify"]').length) {
      const text = clean($(td).text());
      if (text) current.fragmentos[0].parrafos.push(text);
    }
  });
  for (const id of index.keys())
    if (!titles.some((t) => t.id === id))
      errors.push(`instituciones/${book}: título sin cuerpo ${id}`);
  for (const item of titles)
    if (!item.fragmentos[0].parrafos.length)
      errors.push(`instituciones/${book}: título vacío ${item.id}`);
  return titles;
}

function parseNovel($, book) {
  const title = { id: book, rubrica: `Novella ${book}`, fragmentos: [] };
  let fragment;
  $("td").each((_, td) => {
    const names = $(td)
      .find("a[name]")
      .map((__, a) => $(a).attr("name"))
      .get();
    const head = names.find((name) =>
      new RegExp(`^${book}\\.(?:\\d+|praefatio|epilogus)$`, "i").test(name),
    );
    if (head) {
      fragment = { id: head, parrafos: [] };
      title.fragmentos.push(fragment);
      if (/^\d+\.\d+$/.test(head) && /^CAPUT\b/i.test(clean($(td).text())))
        return;
    }
    if (!fragment) return;
    const parts = segments(td, (name) => {
      if (name === fragment.id) return "head";
      if (
        name.startsWith(fragment.id + ".") &&
        /(?:\.pr\.|\.\d+[a-z]?)$/.test(name)
      )
        return "paragraph";
      return null;
    });
    for (const part of parts) if (part.text) fragment.parrafos.push(part.text);
    if (!parts.length && $(td).find('div[align="justify"]').length) {
      const text = clean($(td).text());
      if (text) fragment.parrafos.push(text);
    }
  });
  if (!title.fragmentos.length) {
    fragment = { id: book, parrafos: [] };
    title.fragmentos.push(fragment);
    $("td").each((_, td) => {
      if (!$(td).find('div[align="justify"]').length) return;
      const text = clean($(td).text());
      if (
        text &&
        !/Based upon the Latin text|Translated from the Greek|Text submitted by|Proofreading by/i.test(
          text,
        )
      )
        fragment.parrafos.push(text);
    });
  }
  if (
    !title.fragmentos.length ||
    title.fragmentos.every((f) => !f.parrafos.length)
  )
    errors.push(`novelas/${book}: texto vacío`);
  return [title];
}

function parseIntro($, obra, book, label) {
  const first = $("a[name]")
    .map((_, a) => $(a).attr("name"))
    .get()
    .find((name) => name.endsWith(".pr."));
  if (!first) {
    errors.push(`${obra}/${book}: sin proemio`);
    return [];
  }
  const prefix = first.slice(0, -4);
  const fragment = { id: book, parrafos: [] };
  $("td").each((_, td) => {
    const names = $(td)
      .find("a[name]")
      .map((__, a) => $(a).attr("name"))
      .get();
    if (!names.some((name) => name === first || name.startsWith(prefix + ".")))
      return;
    const parts = segments(td, (name) =>
      name === first || name.startsWith(prefix + ".") ? "paragraph" : null,
    );
    for (const part of parts) if (part.text) fragment.parrafos.push(part.text);
  });
  if (!fragment.parrafos.length) errors.push(`${obra}/${book}: texto vacío`);
  return [{ id: book, rubrica: label, fragmentos: [fragment] }];
}

function auditAnchors($, obra, book, titles, report) {
  if ((obra !== "codex" && obra !== "digesto") || !/^\d+$/.test(book)) return;
  const single = obra === "digesto" && ["30", "31", "32"].includes(book);
  const pattern = new RegExp(
    single ? `^${book}\\.\\d+[a-z]?$` : `^${book}\\.\\d+\\.\\d+[a-z]?$`,
  );
  const sourceIds = $("a[name]")
    .map((_, a) => $(a).attr("name"))
    .get()
    .filter((id) => pattern.test(id));
  const generated = titles.flatMap((title) =>
    title.fragmentos.map((fragment) => fragment.id),
  );
  const seen = new Set();
  for (const id of sourceIds) {
    if (seen.has(id)) report.duplicateIds.push(id);
    seen.add(id);
    if (!generated.includes(id))
      errors.push(`${obra}/${book}: ancla de fragmento omitida ${id}`);
  }
  for (const id of generated)
    if (!seen.has(id))
      errors.push(`${obra}/${book}: fragmento sin ancla ${id}`);
}

function numbers(items, prefix, report) {
  for (const item of items) {
    const seen = new Set();
    for (const fragment of item.fragmentos) {
      if (
        fragment.parrafos.some((p) => /\[Here there is a Greek text\./i.test(p))
      )
        fragment.marcador = true;
      if (seen.has(fragment.id)) report.duplicateIds.push(fragment.id);
      seen.add(fragment.id);
      if (!fragment.parrafos.length) report.emptyFragments.push(fragment.id);
      for (const p of fragment.parrafos) {
        if (
          /<\/?(?:p|div|span|font|strong|em|table|td|br)\b[^>]*>|<a\s+(?:href|name)\b|\bundefined\b|The Roman Law Library|Text submitted by|Proofreading by/i.test(
            p,
          )
        )
          errors.push(`${prefix}: HTML/menu/undefined en ${fragment.id}`);
      }
    }
    const numeric = item.fragmentos
      .map((f) => Number(f.id.split(".").at(-1)))
      .filter(Number.isInteger);
    for (let i = 1; i < numeric.length; i++)
      if (numeric[i] > numeric[i - 1] + 1)
        report.numberGaps.push(`${item.id}: ${numeric[i - 1]}→${numeric[i]}`);
  }
}

await mkdir(CACHE, { recursive: true });
await mkdir("scripts/out", { recursive: true });
const index = {
  codex: await source("codjust.htm"),
  digesto: await source("digest.htm"),
  instituciones: await source("iust_institut.html"),
  novelas: await source("Novellae.htm"),
};
const listings = {
  codex: links(index.codex, (href, label) =>
    /^Componendo\.htm$/i.test(href)
      ? "haec"
      : /^Confirmando\.htm$/i.test(href)
        ? "summa"
        : /^Emendatio\.htm$/i.test(href)
          ? "cordi"
          : /^liber\s+\d+$/i.test(label)
            ? String(Number(label.match(/\d+/)[0]))
            : null,
  ),
  digesto: links(index.digesto, (href, label) =>
    /^compositio\.htm$/i.test(href)
      ? "deo-auctore"
      : /^omnem\.htm$/i.test(href)
        ? "omnem"
        : /^confirmatio\.htm$/i.test(href)
          ? "tanta"
          : /^liber\s+\d+$/i.test(label)
            ? String(Number(label.match(/\d+/)[0]))
            : null,
  ),
  instituciones: links(index.instituciones, (href, label) =>
    /^just_proem\.htm$/i.test(href)
      ? "imperatoriam"
      : /^liber\s+[IVX]+$/i.test(label)
        ? String(
            ["I", "II", "III", "IV"].indexOf(
              label.match(/[IVX]+$/i)[0].toUpperCase(),
            ) + 1,
          )
        : null,
  ),
  novelas: links(index.novelas, (href) =>
    /^Nov\d+\.htm$/i.test(href) ? String(Number(href.match(/\d+/)[0])) : null,
  ),
};
const expected = { codex: 15, digesto: 53, instituciones: 5 };
for (const [obra, count] of Object.entries(expected))
  if (listings[obra].length !== count)
    errors.push(`${obra}: ${listings[obra].length} libros, esperado ${count}`);
const report = {
  source: BASE,
  books: {},
  totals: {},
  omittedPages: [
    "tituli.htm (índice suelto del Digesto)",
    "iust_tit.htm (índice suelto de Instituciones)",
    "Iuliani Epitome Latina Novellarum Iustiniani",
    "Iustiniani XIII Edicta",
    "Appendix constitutionum dispersarum",
  ],
};
for (const obra of ["codex", "digesto", "instituciones", "novelas"]) {
  report.books[obra] = {};
  for (const item of listings[obra]) {
    const $ = await source(item.file);
    const entry = {
      titleCount: 0,
      fragmentCount: 0,
      duplicateIds: [],
      numberGaps: [],
      emptyFragments: [],
      fallbackRubricas: [],
    };
    const isIntro = !/^\d+$/.test(item.libro);
    const titulos = isIntro
      ? parseIntro($, obra, item.libro, item.label)
      : obra === "codex" || obra === "digesto"
        ? parseCodeDigest($, obra, item.libro, entry)
        : obra === "instituciones"
          ? parseInstitutes($, item.libro, entry)
          : parseNovel($, item.libro);
    auditAnchors($, obra, item.libro, titulos, entry);
    numbers(titulos, `${obra}/${item.libro}`, entry);
    entry.titulos_sin_texto = titulos
      .filter((t) => t.sin_texto)
      .map((t) => t.id);
    entry.fragmentos_marcador = titulos.flatMap((t) =>
      t.fragmentos.filter((f) => f.marcador).map((f) => f.id),
    );
    entry.rubricas_faltantes = titulos
      .filter((t) => t.rubrica === null)
      .map((t) => t.id);
    entry.titleCount = titulos.length;
    entry.fragmentCount = titulos.reduce((n, t) => n + t.fragmentos.length, 0);
    report.books[obra][item.libro] = entry;
    const edition =
      obra === "codex" || obra === "instituciones"
        ? "Krueger"
        : obra === "digesto"
          ? "Mommsen–Krueger"
          : "Schoell–Kroll";
    const data = {
      obra,
      libro: item.libro,
      lang: "la",
      estado: "original",
      fuente: {
        edicion: edition,
        url: new URL(item.file, BASE).href,
        ...(credit($) ? { nota: credit($) } : {}),
      },
      titulo_libro: item.label,
      titulos,
    };
    const folder = join(OUT, obra);
    await mkdir(folder, { recursive: true });
    await writeFile(
      join(folder, `${item.libro}.la.json`),
      JSON.stringify(data, null, 2) + "\n",
    );
  }
  report.totals[obra] = {
    books: listings[obra].length,
    titles: Object.values(report.books[obra]).reduce(
      (n, b) => n + b.titleCount,
      0,
    ),
    fragments: Object.values(report.books[obra]).reduce(
      (n, b) => n + b.fragmentCount,
      0,
    ),
    titulos_sin_texto: Object.values(report.books[obra]).flatMap(
      (b) => b.titulos_sin_texto,
    ),
    fragmentos_marcador: Object.values(report.books[obra]).flatMap(
      (b) => b.fragmentos_marcador,
    ),
    rubricas_faltantes: Object.values(report.books[obra]).flatMap(
      (b) => b.rubricas_faltantes,
    ),
  };
}
const novels = new Set(listings.novelas.map((e) => Number(e.libro)));
report.omittedPages.push(
  ...Array.from({ length: 168 }, (_, i) => i + 1)
    .filter((n) => !novels.has(n))
    .map((n) => `Novella ${n} (sin enlace en Novellae.htm)`),
);
report.errors = errors;
await writeFile(
  "scripts/out/corpus-la-report.json",
  JSON.stringify(report, null, 2) + "\n",
);
console.log(
  JSON.stringify(
    Object.fromEntries(
      Object.entries(report.totals).map(([obra, total]) => [
        obra,
        {
          books: total.books,
          titles: total.titles,
          fragments: total.fragments,
          sinTexto: total.titulos_sin_texto.length,
          marcadores: total.fragmentos_marcador.length,
          rubricasFaltantes: total.rubricas_faltantes.length,
        },
      ]),
    ),
  ),
);
if (errors.length) {
  console.error(errors.slice(0, 50).join("\n"));
  console.error(`${errors.length} errores; ver reporte`);
  process.exitCode = 1;
}

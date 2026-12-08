import { readFile, mkdir, writeFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";
import * as cheerio from "cheerio";

const BASE = "https://droitromain.univ-grenoble-alpes.fr/Anglica/";
const CACHE = ".cache/scott";
const OUT = "src/content/corpus";
const USER_AGENT =
  "CIC-corpus/1.0 (+https://github.com/jesushernan3/corpusiuriscivilis)";
const clean = (v) => v.replace(/[\s\u00a0]+/g, " ").trim();
const roman = (s) => {
  let n = 0,
    prev = 0;
  for (const c of s.toUpperCase().split("").reverse()) {
    const v = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }[c] || 0;
    n += v < prev ? -v : v;
    prev = v;
  }
  return n;
};
const titleHeading = (text) => {
  const match = text.match(
    /^(?:TIT\.?|TITLE\.?)\s+([0-9]+|[IVXLC]+)\.?\s*(.*)$/i,
  );
  if (!match) return null;
  return {
    number: /^[0-9]+$/.test(match[1]) ? Number(match[1]) : roman(match[1]),
    rubrica: match[2] || null,
  };
};
let lastRequest = 0;
async function source(file) {
  const path = join(CACHE, file);
  let bytes;
  if (existsSync(path)) bytes = await readFile(path);
  else {
    await new Promise((r) =>
      setTimeout(r, Math.max(0, 1050 - (Date.now() - lastRequest))),
    );
    lastRequest = Date.now();
    const res = await fetch(new URL(file, BASE), {
      headers: { "User-Agent": USER_AGENT },
    });
    if (!res.ok) throw new Error(`${file}: HTTP ${res.status}`);
    bytes = Buffer.from(await res.arrayBuffer());
    await writeFile(path, bytes);
    console.log(`Descargado ${file} (${bytes.length} bytes)`);
  }
  const probe = bytes.subarray(0, 2000).toString("latin1");
  const encoding = /charset\s*=\s*["']?utf-?8/i.test(probe) ? "utf8" : "latin1";
  return cheerio.load(bytes.toString(encoding));
}
function paras($, element) {
  const out = [];
  let value = "";
  const push = () => {
    const t = clean(value);
    if (t) out.push(t);
    value = "";
  };
  const walk = (node) => {
    if (node.type === "text") {
      value += node.data;
      return;
    }
    if (node.name === "br") {
      push();
      return;
    }
    for (const child of node.children || []) walk(child);
  };
  walk(element);
  push();
  return out;
}
function parseCodeDigest($, obra, book) {
  const titles = [];
  let title, frag;
  const single = obra === "digesto" && ["30", "31", "32"].includes(book);
  if (single) {
    title = { id: `${book}.0`, rubrica: null, fragmentos: [] };
    titles.push(title);
  }
  $("p").each((_, e) => {
    const p = $(e),
      t = clean(p.text());
    if (!t) return;
    const titleMatch = titleHeading(t);
    if (titleMatch) {
      if (!single) {
        title = {
          id: `${book}.${titleMatch.number}`,
          rubrica: titleMatch.rubrica,
          fragmentos: [],
        };
        titles.push(title);
      } else title.rubrica = titleMatch.rubrica;
      frag = undefined;
      return;
    }
    if (/^Titles\s+\d+[-�]\d+\./i.test(t)) {
      title = undefined;
      frag = undefined;
      return;
    }
    if (!title) return;
    const numbered = t.match(/^(\d+)\.\s*(.*)$/);
    if (numbered && !/^\(\d+\)/.test(t)) {
      frag = { id: `${single ? book : title.id}.${numbered[1]}`, parrafos: [] };
      title.fragmentos.push(frag);
      const rest = numbered[2];
      if (obra === "digesto") {
        frag.inscriptio = rest;
      } else if (rest) frag.parrafos.push(rest);
      return;
    }
    if (obra === "digesto" && !frag && title.fragmentos.length === 0) {
      frag = { id: `${single ? book : title.id}.1`, parrafos: [] };
      title.fragmentos.push(frag);
    }
    if (frag) frag.parrafos.push(...paras($, e));
    else (title.parrafos ??= []).push(...paras($, e));
  });
  for (const t of titles)
    if (!t.fragmentos.length && !t.parrafos?.length) t.sin_texto = true;
  return titles;
}
function parseInstitutes($, book) {
  const titles = [];
  let title;
  $("td").each((_, e) => {
    const td = $(e),
      t = clean(td.text());
    if (!t) return;
    const name = td
      .find("a[name]")
      .map((__, a) => $(a).attr("name"))
      .get()
      .find((n) => /^[IVXLCDM]+$/i.test(n));
    const heading = titleHeading(t);
    if (name) {
      const number = heading?.number ?? roman(name);
      title = {
        id: `${book}.${number}`,
        rubrica: heading?.rubrica ?? t,
        fragmentos: [{ id: `${book}.${number}`, parrafos: [] }],
      };
      titles.push(title);
      return;
    }
    if (title && td.find('[align="justify"]').length)
      title.fragmentos[0].parrafos.push(...paras($, e));
  });
  return titles;
}
function parseNovella($, book) {
  const title = {
    id: book,
    rubrica: `Novel ${book}`,
    fragmentos: [],
    parrafos: [],
  };
  let frag;
  $("td").each((_, e) => {
    const td = $(e),
      t = clean(td.text());
    if (!t) return;
    if (/^PREFACE\.?$/i.test(t)) {
      frag = { id: `${book}.praefatio`, parrafos: [] };
      title.fragmentos.push(frag);
      return;
    }
    const chapter = t.match(/^CHAPTER\s+([IVXLCDM]+|\d+)\./i);
    if (chapter) {
      frag = {
        id: `${book}.${/^[0-9]+$/.test(chapter[1]) ? chapter[1] : roman(chapter[1])}`,
        parrafos: [],
      };
      title.fragmentos.push(frag);
      return;
    }
    if (/^EPILOGUE\.?$/i.test(t)) {
      frag = { id: `${book}.epilogus`, parrafos: [] };
      title.fragmentos.push(frag);
      return;
    }
    if (td.find('[align="justify"]').length) {
      if (frag) frag.parrafos.push(...paras($, e));
      else title.parrafos.push(...paras($, e));
    }
  });
  if (title.fragmentos.length) delete title.parrafos;
  else {
    let afterCredit = false;
    title.parrafos = [];
    $("td").each((_, e) => {
      const t = clean($(e).text());
      if (/S\.\s*P\.\s*Scott,\s*The Civil Law/i.test(t)) {
        afterCredit = true;
        return;
      }
      if (afterCredit && t && !/^(?:THE ENACTMENTS|~)/i.test(t))
        title.parrafos.push(...paras($, e));
    });
  }
  return [title];
}
function parseIntro($, latin) {
  const title = latin.titulos[0];
  const paragraphs = [];
  let afterCredit = false;
  $("td").each((_, e) => {
    const td = $(e),
      t = clean(td.text());
    if (/S\.\s*P\.\s*Scott,\s*The Civil Law/i.test(t)) {
      afterCredit = true;
      return;
    }
    if (afterCredit && t && td.find('[align="justify"]').length)
      paragraphs.push(...paras($, e));
  });
  return [
    {
      id: title.id,
      rubrica: title.rubrica,
      fragmentos: paragraphs.length
        ? [{ id: title.fragmentos[0].id, parrafos: paragraphs }]
        : [],
      parrafos: paragraphs,
    },
  ];
}
function allParagraphs(titles) {
  return titles.flatMap((title) => [
    ...(title.parrafos ?? []),
    ...title.fragmentos.flatMap((fragment) => fragment.parrafos),
  ]);
}
function assertParagraphBoundaries(titles, obra, book) {
  const heading = /^\s*(?:TIT\.?|TITLE\.?)\s+[0-9IVXLC]+\b/i;
  for (const title of titles) {
    const otherRubrics = titles
      .filter((other) => other !== title && other.rubrica)
      .map((other) => ({
        id: other.id,
        text: clean(other.rubrica),
      }));
    for (const paragraph of allParagraphs([title])) {
      if (heading.test(paragraph))
        throw new Error(
          `${obra}/${book}/${title.id}: encabezado dentro del párrafo: ${paragraph.slice(0, 100)}`,
        );
      const content = clean(paragraph);
      const absorbed = otherRubrics.find((rubric) =>
        content.includes(rubric.text),
      );
      if (absorbed)
        throw new Error(
          `${obra}/${book}/${title.id}: rúbrica de ${absorbed.id} dentro del párrafo: ${paragraph.slice(0, 100)}`,
        );
    }
  }
}
const wordCount = (text) =>
  (text.match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g) ?? []).length;
function sourceBodyWords($, obra, book) {
  let text = "";
  if (/^\d+$/.test(book) && (obra === "codex" || obra === "digesto")) {
    let started = false;
    $("p").each((_, element) => {
      const paragraph = clean($(element).text());
      if (titleHeading(paragraph)) {
        started = true;
        return;
      }
      if (started && !/^Titles\s+\d+[-�]\d+\./i.test(paragraph))
        text += ` ${paragraph.replace(/^\d+\.\s*/, "")}`;
    });
  } else {
    $("td").each((_, element) => {
      const td = $(element);
      if (td.find('[align="justify"]').length)
        text += ` ${paras($, element).join(" ")}`;
    });
  }
  return wordCount(text);
}
function jsonBodyWords(titles) {
  return titles.reduce(
    (count, title) =>
      count +
      wordCount(
        [
          ...(title.parrafos ?? []),
          ...title.fragmentos.flatMap((fragment) => [
            fragment.inscriptio ?? "",
            ...fragment.parrafos,
          ]),
        ].join(" "),
      ),
    0,
  );
}
function indexLinks($, obra) {
  const map = new Map();
  $("a[href]").each((_, a) => {
    const href = $(a).attr("href")?.split("#")[0];
    if (!href || /^https?:/i.test(href)) return;
    const label = clean($(a).text());
    let id;
    if (obra === "novelas" && /^\d+$/.test(label)) id = String(Number(label));
    else if (obra === "instituciones" && /^Preamble$/i.test(label))
      id = "imperatoriam";
    else if (/Preface/i.test(label))
      id =
        { First: "haec", Second: "summa", Third: "cordi" }[
          label.match(/First|Second|Third/i)?.[0]
        ] ?? null;
    else {
      const m = label.match(/Book\s*([IVXLCDM]+|\d+)/i);
      if (m)
        id = /^\d+$/.test(m[1]) ? String(Number(m[1])) : String(roman(m[1]));
    }
    if (obra === "digesto" && id && ["haec", "summa", "cordi"].includes(id))
      id = { haec: "deo-auctore", summa: "omnem", cordi: "tanta" }[id];
    if (id && !map.has(id)) map.set(id, href);
  });
  return map;
}
function align(latin, raw, stats) {
  const byId = new Map(raw.map((t) => [t.id, t]));
  const result = [];
  for (const lt of latin.titulos) {
    const en = byId.get(lt.id);
    if (!en) {
      stats.faltantes.push(lt.id);
      continue;
    }
    const a = lt.fragmentos,
      b = en.fragmentos;
    if (!b.length) {
      if (!en.parrafos?.length) {
        stats.faltantes.push(lt.id);
        continue;
      }
      if (a.length === 1) {
        result.push({
          id: lt.id,
          rubrica: en.rubrica,
          fragmentos: [{ id: a[0].id, parrafos: en.parrafos }],
        });
        stats.alineados++;
      } else {
        result.push({
          id: lt.id,
          rubrica: en.rubrica,
          bloque: true,
          parrafos: en.parrafos,
          fragmentos: [],
        });
        stats.bloque_sin_secciones.push(lt.id);
      }
      stats.titulos_alineados++;
      continue;
    }
    const same = a.length === b.length;
    const diff = [];
    if (!same)
      stats.desalineados.push({
        titulo: lt.id,
        latin: a.map((f) => f.id),
        scott: b.map((f) => f.id),
      });
    const aligned = [];
    if (same) {
      for (let i = 0; i < a.length; i++) {
        const f = { ...b[i], id: a[i].id };
        aligned.push(f);
        if (!a[i].parrafos.length || a[i].marcador) stats.solo_en.push(f.id);
        else stats.alineados++;
      }
    } else {
      const latinIds = new Map(a.map((f) => [f.id, f]));
      for (const f of b) {
        if (latinIds.has(f.id)) {
          aligned.push(f);
          const lf = latinIds.get(f.id);
          if (!lf.parrafos.length || lf.marcador) stats.solo_en.push(f.id);
          else stats.alineados++;
        } else {
          stats.solo_en.push(f.id);
          aligned.push(f);
        }
      }
    }
    result.push({
      id: lt.id,
      rubrica: en.rubrica,
      sin_texto: en.sin_texto,
      fragmentos: aligned,
    });
    stats.titulos_alineados++;
  }
  return result;
}
await mkdir(CACHE, { recursive: true });
await mkdir("scripts/out", { recursive: true });
const configs = [
  ["codex", "codjust_Scott.htm"],
  ["digesto", "digest_Scott.htm"],
  ["instituciones", "iust_institut_Scott.html"],
  ["novelas", "Novellae_Scott.htm"],
];
const report = { fuente: BASE, obras: {}, libros: [], errores: [] };
for (const [obra, index] of configs) {
  const links = indexLinks(await source(index), obra);
  const files = (await readdir(join(OUT, obra)))
    .filter((x) => x.endsWith(".la.json"))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const total = {
    fragmentos_latinos: 0,
    alineados: 0,
    solo_en: 0,
    desalineados: 0,
    faltantes: 0,
    bloque_sin_secciones: 0,
  };
  for (const file of files) {
    const latin = JSON.parse(await readFile(join(OUT, obra, file), "utf8"));
    const book = latin.libro,
      href = links.get(book);
    const stats = {
      obra,
      libro: book,
      archivo: href || null,
      titulos_alineados: 0,
      desalineados: [],
      faltantes: [],
      bloque_sin_secciones: [],
      solo_en: [],
      alineados: 0,
    };
    stats.fragmentos_latinos = latin.titulos.reduce(
      (n, t) => n + t.fragmentos.length,
      0,
    );
    total.fragmentos_latinos += stats.fragmentos_latinos;
    if (!href) {
      stats.faltantes.push(...latin.titulos.map((t) => t.id));
      report.libros.push(stats);
      total.faltantes += stats.faltantes.length;
      continue;
    }
    const $ = await source(href);
    let raw;
    if (!/^\d+$/.test(book)) raw = parseIntro($, latin);
    else if (obra === "codex" || obra === "digesto")
      raw = parseCodeDigest($, obra, book);
    else if (obra === "instituciones") raw = parseInstitutes($, book);
    else raw = parseNovella($, book);
    if (
      !raw.length ||
      raw.every((t) => !t.fragmentos.length && !t.parrafos?.length)
    ) {
      report.errores.push(
        `${obra}/${book}: estructura sin texto reconocible (${href})`,
      );
      stats.faltantes.push(...latin.titulos.map((t) => t.id));
      report.libros.push(stats);
      total.faltantes += stats.faltantes.length;
      continue;
    }
    assertParagraphBoundaries(raw, obra, book);
    const titles = align(latin, raw, stats);
    assertParagraphBoundaries(titles, obra, book);
    stats.palabras_fuente = sourceBodyWords($, obra, book);
    stats.palabras_json = jsonBodyWords(titles);
    stats.cobertura_palabras = stats.palabras_fuente
      ? Number(((100 * stats.palabras_json) / stats.palabras_fuente).toFixed(2))
      : null;
    const data = {
      obra,
      libro: book,
      lang: "en",
      estado: "scott",
      fuente: {
        edicion: "S. P. Scott, The Civil Law, Cincinnati, 1932",
        url: new URL(href, BASE).href,
      },
      titulo_libro: latin.titulo_libro,
      titulos: titles,
    };
    await writeFile(
      join(OUT, obra, `${book}.en.json`),
      JSON.stringify(data, null, 2) + "\n",
    );
    report.libros.push(stats);
    if (global.gc) global.gc();
    total.alineados += stats.alineados;
    total.solo_en += stats.solo_en.length;
    total.desalineados += stats.desalineados.length;
    total.bloque_sin_secciones += stats.bloque_sin_secciones.length;
    total.faltantes += stats.faltantes.length;
  }
  report.obras[obra] = {
    ...total,
    porcentaje_alineado: Number(
      ((100 * total.alineados) / total.fragmentos_latinos).toFixed(2),
    ),
  };
  console.log(obra, report.obras[obra]);
}
await writeFile(
  "scripts/out/corpus-en-report.json",
  JSON.stringify(report, null, 2) + "\n",
);
console.log("Reporte escrito: scripts/out/corpus-en-report.json");

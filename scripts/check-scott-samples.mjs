import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import * as cheerio from "cheerio";
const normalize = (s) => s.replace(/[\s\u00a0]+/g, " ").trim();
async function html(file) {
  const bytes = await readFile(".cache/scott/" + file);
  const probe = bytes.subarray(0, 2000).toString("latin1");
  return cheerio.load(
    bytes.toString(
      /charset\s*=\s*["']?utf-?8/i.test(probe) ? "utf8" : "latin1",
    ),
  );
}
async function json(obra, book) {
  return JSON.parse(
    await readFile(`src/content/corpus/${obra}/${book}.en.json`, "utf8"),
  );
}
function compare(label, expected, actual) {
  assert.equal(
    normalize(expected),
    normalize(actual),
    `${label}: texto diferente`,
  );
  console.log(
    `${label}: ${normalize(expected).split(" ").length} palabras idénticas`,
  );
}
function pFragment($, titleNumber, fragmentNumber, obra) {
  let inTitle = false,
    inFragment = false;
  const lines = [];
  $("p").each((_, p) => {
    const t = normalize($(p).text());
    const title = t.match(/^(?:Title|Tit\.)\s*(\d+)\./i);
    if (title) {
      inTitle = Number(title[1]) === titleNumber;
      inFragment = false;
      return;
    }
    if (!inTitle) return;
    const number = t.match(/^(\d+)\.\s*/);
    if (number) {
      if (inFragment) {
        inFragment = false;
        return;
      }
      inFragment = Number(number[1]) === fragmentNumber;
      if (inFragment) lines.push(t.slice(number[0].length));
      return;
    }
    if (inFragment) lines.push(t);
  });
  assert(lines.length, `${obra}: fragmento de muestra no encontrado`);
  return lines.join(" ");
}
{
  const $ = await html("CJ1_Scott.htm");
  const data = await json("codex", "1");
  const f = data.titulos
    .find((t) => t.id === "1.1")
    .fragmentos.find((f) => f.id === "1.1.1");
  compare("C. 1.1.1", [...f.parrafos].join(" "), pFragment($, 1, 1, "Codex"));
}
{
  const $ = await html("D2_Scott.htm");
  const data = await json("digesto", "2");
  const f = data.titulos
    .find((t) => t.id === "2.4")
    .fragmentos.find((f) => f.id === "2.4.10");
  compare(
    "D. 2.4.10",
    [f.inscriptio, ...f.parrafos].join(" "),
    pFragment($, 4, 10, "Digesto"),
  );
}
{
  const $ = await html("just1_Scott.htm");
  const data = await json("instituciones", "1");
  const f = data.titulos.find((t) => t.id === "1.1").fragmentos[0];
  const cells = $("td").toArray();
  const i = cells.findIndex((e) => /^TIT\.\s*1\b/.test(normalize($(e).text())));
  assert(i >= 0, "Inst. 1.1: título no encontrado");
  const source = cells
    .slice(i + 1)
    .find((e) => $(e).find('[align="justify"]').length);
  compare("Inst. 1.1", f.parrafos.join(" "), $(source).text());
}
{
  const $ = await html("N1_Scott.htm");
  const data = await json("novelas", "1");
  const sections = new Map();
  let current;
  $("td").each((_, e) => {
    const t = normalize($(e).text());
    if (/^PREFACE\.?$/i.test(t)) current = "1.praefatio";
    else if (/^CHAPTER\s+([IVXLCDM]+)\./i.test(t)) {
      const r = t.match(/^CHAPTER\s+([IVXLCDM]+)\./i)[1];
      current =
        "1." +
        {
          I: 1,
          II: 2,
          III: 3,
          IV: 4,
          V: 5,
          VI: 6,
          VII: 7,
          VIII: 8,
          IX: 9,
          X: 10,
        }[r];
    } else if (/^EPILOGUE\.?$/i.test(t)) current = "1.epilogus";
    else if (current && $(e).find('[align="justify"]').length)
      sections.set(current, [...(sections.get(current) || []), t]);
  });
  const fs = data.titulos[0].fragmentos;
  for (const f of fs)
    compare(
      `Nov. 1 ${f.id}`,
      f.parrafos.join(" "),
      (sections.get(f.id) || []).join(" "),
    );
}

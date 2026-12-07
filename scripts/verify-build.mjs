import fs from "node:fs";
import path from "node:path";
const dist = path.resolve("dist");
if (!fs.existsSync(dist))
  throw new Error("No existe dist/. Ejecutá pnpm build.");
const pages = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const target = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(target);
    else if (entry.name.endsWith(".html")) pages.push(target);
  }
}
walk(dist);
const errors = [];
const counts = { es: 0, la: 0, en: 0 };
const idsByFile = new Map();
for (const file of pages) {
  const html = fs.readFileSync(file, "utf8");
  idsByFile.set(
    file,
    new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1])),
  );
}
for (const file of pages) {
  const html = fs.readFileSync(file, "utf8");
  const relative = path.relative(dist, file).replaceAll("\\", "/");
  const lang = html.match(/<html[^>]*\blang="(es|la|en)"/)?.[1];
  if (!lang) errors.push(relative + ": falta html lang válido");
  else counts[lang]++;
  if ([...html.matchAll(/<h1\b/gi)].length !== 1)
    errors.push(relative + ": debe tener exactamente un h1");
  if (
    !/<link[^>]*rel="canonical"[^>]*href="https:\/\/corpusiuriscivilis\.crmode\.com\//.test(
      html,
    )
  )
    errors.push(relative + ": canonical inválido");
  for (const code of ["es", "la", "en", "x-default"]) {
    if (
      !new RegExp('<link[^>]*rel="alternate"[^>]*hreflang="' + code + '"').test(
        html,
      )
    )
      errors.push(relative + ": falta hreflang " + code);
  }
  const hasLatin = /<(?:article|nav|section|div)[^>]*\blang="la"/.test(html);
  if (lang !== "la" && hasLatin && !html.includes("data-translation-notice"))
    errors.push(relative + ": texto latino sin aviso");
  for (const match of html.matchAll(/<a\b[^>]*\bhref="([^"]*)"/g)) {
    const href = match[1].replaceAll("&amp;", "&");
    if (!href || /^(?:https?:|mailto:|tel:|javascript:)/.test(href)) continue;
    let url;
    try {
      url = new URL(
        href,
        "https://corpusiuriscivilis.crmode.com/" +
          relative.replace(/index\.html$/, ""),
      );
    } catch {
      errors.push(relative + ": enlace inválido " + href);
      continue;
    }
    if (url.origin !== "https://corpusiuriscivilis.crmode.com") continue;
    const target = path.join(
      dist,
      decodeURIComponent(url.pathname).replace(/^\/+/, "").replace(/\/$/, "") +
        "/index.html",
    );
    const targetFile = fs.existsSync(target)
      ? target
      : path.join(dist, decodeURIComponent(url.pathname).replace(/^\/+/, ""));
    if (!fs.existsSync(targetFile)) {
      errors.push(relative + ": enlace roto " + href);
      continue;
    }
    if (
      url.hash &&
      !idsByFile.get(targetFile)?.has(decodeURIComponent(url.hash.slice(1)))
    )
      errors.push(relative + ": ancla rota " + href);
  }
}
const jsFiles = [];
function jsWalk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const target = path.join(dir, entry.name);
    if (entry.isDirectory()) jsWalk(target);
    else if (entry.name.endsWith(".js")) jsFiles.push(target);
  }
}
jsWalk(dist);
for (const file of jsFiles)
  if (fs.statSync(file).size > 5120)
    errors.push("JS mayor a 5 KB: " + path.relative(dist, file));
for (const file of pages) {
  const html = fs.readFileSync(file, "utf8");
  let bytes = 0;
  for (const match of html.matchAll(
    /<script\b([^>]*)>([\s\S]*?)<\/script>/gi,
  )) {
    const src = match[1].match(/\bsrc="([^"]+)"/)?.[1];
    if (!src) {
      bytes += Buffer.byteLength(match[2]);
      continue;
    }
    if (/^https?:/.test(src)) continue; // Umami u otros scripts externos
    const local = path.join(dist, src.replace(/^\/+/, ""));
    if (fs.existsSync(local)) bytes += fs.statSync(local).size;
  }
  if (bytes > 5120)
    errors.push(
      path.relative(dist, file) +
        ": JS por página mayor a 5 KB (" +
        bytes +
        " bytes)",
    );
}
console.log(
  "Páginas: " +
    pages.length +
    " (es " +
    counts.es +
    ", la " +
    counts.la +
    ", en " +
    counts.en +
    ")",
);
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else console.log("Verificación OK");

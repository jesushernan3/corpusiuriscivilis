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
const site = "https://corpusiuriscivilis.crmode.com";
const sitemapIndex = path.join(dist, "sitemap-index.xml");
const seenSitemapUrls = new Set();
if (!fs.existsSync(sitemapIndex)) errors.push("falta sitemap-index.xml");
else {
  const indexXml = fs.readFileSync(sitemapIndex, "utf8");
  const sitemapUrls = [...indexXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (m) => m[1],
  );
  if (!sitemapUrls.length) errors.push("sitemap-index.xml sin sitemaps");
  for (const sitemapUrl of sitemapUrls) {
    const url = new URL(sitemapUrl);
    if (url.origin !== site) {
      errors.push("sitemap fuera del dominio: " + sitemapUrl);
      continue;
    }
    const sitemapFile = path.join(dist, url.pathname.replace(/^\//, ""));
    if (!fs.existsSync(sitemapFile)) {
      errors.push("sitemap no existe en dist: " + sitemapUrl);
      continue;
    }
    const xml = fs.readFileSync(sitemapFile, "utf8");
    for (const match of xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>/g)) {
      const pageUrl = new URL(match[1]);
      if (pageUrl.origin !== site) {
        errors.push("URL fuera del dominio en sitemap: " + match[1]);
        continue;
      }
      if (seenSitemapUrls.has(pageUrl.href))
        errors.push("URL duplicada en sitemap: " + pageUrl.href);
      seenSitemapUrls.add(pageUrl.href);
      const pageFile = path.join(
        dist,
        decodeURIComponent(pageUrl.pathname).replace(/^\//, ""),
        "index.html",
      );
      if (!fs.existsSync(pageFile))
        errors.push("URL del sitemap sin página en dist: " + pageUrl.href);
      if (/\/a-propos\/$/.test(pageUrl.pathname))
        errors.push("redirección en sitemap: " + pageUrl.href);
    }
    for (const match of xml.matchAll(/<xhtml:link[^>]*href="([^"]+)"/g)) {
      const alternate = new URL(match[1]);
      const file = path.join(
        dist,
        decodeURIComponent(alternate.pathname).replace(/^\//, ""),
        "index.html",
      );
      if (alternate.origin !== site || !fs.existsSync(file))
        errors.push("alternate del sitemap sin página en dist: " + match[1]);
    }
  }
  const expected = pages.filter((file) => {
    const relative = path.relative(dist, file).replaceAll("\\", "/");
    return (
      relative !== "index.html" &&
      relative !== "404.html" &&
      !/^(es|la|en)\/a-propos\/index\.html$/.test(relative)
    );
  });
  if (seenSitemapUrls.size !== expected.length)
    errors.push(
      `sitemap incompleto: ${seenSitemapUrls.size}/${expected.length} páginas`,
    );
}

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

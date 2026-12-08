import type { Lang } from "./ui";
export const langs: Lang[] = ["es", "la", "en"];
export const obras = ["codex", "digesto", "instituciones", "novelas"] as const;
export type Obra = (typeof obras)[number];
export const fixed = [
  "about",
  "contact",
  "terms",
  "privacy",
  "licenses",
] as const;
export type Fixed = (typeof fixed)[number];
const slugs: Record<Fixed, Record<Lang, string>> = {
  about: { es: "acerca", la: "acerca", en: "about" },
  contact: { es: "contacto", la: "contacto", en: "contact" },
  terms: { es: "terminos", la: "terminos", en: "terms" },
  privacy: { es: "privacidad", la: "privacidad", en: "privacy" },
  licenses: { es: "licencias", la: "licencias", en: "licenses" },
};
export function fixedSlug(key: Fixed, lang: Lang) {
  return slugs[key][lang];
}
export function switchPath(path: string, lang: Lang) {
  const parts = path.split("/").filter(Boolean);
  parts[0] = lang;
  const key = fixed.find((k) => Object.values(slugs[k]).includes(parts[1]));
  if (key) parts[1] = slugs[key][lang];
  return "/" + parts.join("/") + "/";
}
export function workPath(
  lang: Lang,
  obra: Obra,
  libro?: string,
  titulo?: string,
) {
  return "/" + [lang, obra, libro, titulo].filter(Boolean).join("/") + "/";
}
export const bookSlugs: Record<Obra, string[]> = {
  codex: [
    "haec",
    "summa",
    "cordi",
    ...Array.from({ length: 12 }, (_, i) => String(i + 1)),
  ],
  digesto: [
    "deo-auctore",
    "omnem",
    "tanta",
    ...Array.from({ length: 50 }, (_, i) => String(i + 1)),
  ],
  instituciones: [
    "imperatoriam",
    ...Array.from({ length: 4 }, (_, i) => String(i + 1)),
  ],
  novelas: Array.from({ length: 168 }, (_, i) => String(i + 1)),
};
const introNames: Partial<Record<Obra, Record<string, string>>> = {
  codex: {
    haec: "De novo codice componendo",
    summa: "De Iustiniano codice confirmando",
    cordi: "De emendatione codicis Iustiniani et secunda eius editione",
  },
  digesto: {
    "deo-auctore": "Constitutio Deo auctore",
    omnem: "Constitutio Omnem",
    tanta: "Constitutio Tanta",
  },
  instituciones: {
    imperatoriam: "Prooemium de confirmatione Institutionum",
  },
};
function roman(n: number) {
  const units: [number, string][] = [
    [100, "C"],
    [90, "XC"],
    [50, "L"],
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ];
  let out = "";
  for (const [value, symbol] of units)
    while (n >= value) {
      out += symbol;
      n -= value;
    }
  return out;
}
export function bookName(libro: string, lang: Lang, obra: Obra) {
  if (introNames[obra]?.[libro]) return introNames[obra]![libro];
  if (/^\d+$/.test(libro))
    return (
      (lang === "es" ? "Libro " : lang === "la" ? "Liber " : "Book ") +
      roman(Number(libro))
    );
  return libro;
}

export const workLabels: Record<Lang, Record<Obra, string>> = {
  es: {
    codex: "Codex",
    digesto: "Digesto",
    instituciones: "Instituciones",
    novelas: "Novelas",
  },
  la: {
    codex: "Codex",
    digesto: "Digesta",
    instituciones: "Institutiones",
    novelas: "Novellae",
  },
  en: {
    codex: "Codex",
    digesto: "Digest",
    instituciones: "Institutes",
    novelas: "Novels",
  },
};

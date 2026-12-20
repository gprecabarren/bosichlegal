export type SearchEntry = { title: string; trail: string; href: string; keywords?: string; kind: "section" | "item" | "field" };

export function normalizeSearch(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

const ignored = new Set(["el", "la", "las", "los", "de", "del", "para", "en", "un", "una", "y"]);
const groups = [
  ["foto", "fotos", "imagen", "imagenes", "fotografia", "portada", "banner"],
  ["noticia", "noticias", "articulo", "articulos", "publicacion", "publicaciones", "blog"],
  ["seo", "google", "indexacion", "posicionamiento", "buscadores"],
  ["ubicacion", "direccion", "lugar", "oficina", "oficinas", "mapa"],
  ["equipo", "miembros", "integrantes", "profesionales"],
  ["tributario", "tributaria", "tributarios", "impuestos", "tributacion"],
  ["eliminadas", "papelera", "restaurar", "recuperar"],
  ["categorias", "categoria", "temas", "clasificacion"],
  ["letra", "fuente", "tipografia"],
];
const synonyms = new Map(groups.flatMap(group => group.map(word => [word, group] as const)));

export function searchEntries(entries: SearchEntry[], query: string) {
  const phrase = normalizeSearch(query);
  if (!phrase) return [];
  const tokens = phrase.split(" ");
  const useful = tokens.filter(word => !ignored.has(word));
  return entries.flatMap(entry => {
    const title = normalizeSearch(entry.title);
    const titleWords = title.split(" ");
    const keywords = normalizeSearch(entry.keywords || "").split(" ");
    const context = normalizeSearch(entry.trail).split(" ");
    const scores = (useful.length ? useful : tokens).map(word => {
      const match = (words: string[]) => words.some(value => value.startsWith(word) || synonyms.get(word)?.includes(value));
      return titleWords.includes(word) ? 15 : match(titleWords) ? 11 : match(keywords) ? 8 : match(context) ? 5 : 0;
    });
    if (scores.includes(0)) return [];
    return [{ entry, score: scores.reduce((sum, score) => sum + score, (title === phrase ? 25 : title.startsWith(phrase) ? 10 : 0) + (entry.kind === "item" ? 5 : entry.kind === "section" ? 2 : 0)) }];
  }).sort((a,b) => b.score - a.score).slice(0,9).map(({entry}) => entry);
}

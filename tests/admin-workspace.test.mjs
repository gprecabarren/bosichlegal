import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { searchEntries } from "../src/lib/admin-search.ts";
import { sanitizeNewsHtml, sanitizeNewsImageUrl } from "../src/lib/news-html.ts";
import { nexoProfile, defaultNexoProfile } from "../src/lib/nexo.ts";
import { defaultAppearance, appearanceOf, validBrandLogo } from "../src/lib/appearance.ts";

test("admin search ranks accentless matches and recognizes familiar synonyms", () => {
  const entries = [
    { title: "Noticias", href: "/admin/crear-blog", trail: "Administración", kind: "section" },
    { title: "Defensa tributaria en Concepción", href: "/admin/servicios/paginas/1", trail: "Servicios", kind: "item" },
    { title: "Imagen principal", href: "/admin/paginas/inicio#campo-heroImage", trail: "Inicio · Presentación", kind: "field" },
  ];
  assert.equal(searchEntries(entries, "impuestos concepcion")[0], entries[1]);
  assert.equal(searchEntries(entries, "foto de inicio")[0], entries[2]);
  assert.equal(searchEntries(entries, "blog")[0], entries[0]);
  assert.deepEqual(searchEntries(entries, ""), []);
});

test("news sanitization preserves sources and editing markup while normalizing article headings", () => {
  const original = '<h1>Subtítulo</h1><p><a href="https://www.bcn.cl/?a=1&amp;b=2" target="_blank">BCN</a></p><figure class="news-image-align-center"><img class="news-image-size-medium" src="/assets/site/services-hero.png" alt="Foto"></figure>';
  const safe = sanitizeNewsHtml(original);
  assert.match(safe, /<h2>Subtítulo<\/h2>/);
  assert.match(safe, /a=1&amp;b=2/);
  assert.match(safe, /rel="noopener noreferrer"/);
  assert.match(safe, /news-image-align-center/);
  assert.equal(sanitizeNewsHtml(safe), safe);
  assert.equal(sanitizeNewsImageUrl("//example.com/file.png"), "");
  assert.equal(sanitizeNewsImageUrl("file:///image.png"), "");
});

test("categories use private writes and deleting only removes the post association", () => {
  const sql = readFileSync(new URL("../supabase/migrations/20261220032301_news_categories.sql", import.meta.url), "utf8");
  assert.match(sql, /references public\.news_categories\(id\) on delete set null/i);
  assert.match(sql, /enable row level security/i);
  assert.match(sql, /revoke all on public\.news_categories from public, anon, authenticated/i);
});

test("appearance defaults remain unchanged and custom logo paths are validated", () => {
  assert.deepEqual(appearanceOf(undefined), defaultAppearance);
  assert.equal(validBrandLogo(defaultAppearance.headerLogo), true);
  assert.equal(validBrandLogo("/assets/../other.svg"), false);
});

test("NexoAbogados accepts its own profile links or identifiers and can be hidden", () => {
  assert.equal(nexoProfile(undefined), defaultNexoProfile);
  assert.equal(nexoProfile("bosich-ortega-abogados-7075"), defaultNexoProfile);
  assert.equal(nexoProfile(""), "");
  assert.equal(nexoProfile("https://example.org/abogado/123"), "");
});

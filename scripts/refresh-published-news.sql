begin;

create schema if not exists editorial_private;
revoke all on schema editorial_private from public, anon, authenticated;

create table if not exists editorial_private.news_backup_20261220 (
  id uuid primary key,
  original jsonb not null,
  saved_at timestamptz not null default now()
);
alter table editorial_private.news_backup_20261220 enable row level security;

insert into public.news_categories (slug, title, description) values
  ('derecho-civil', 'Derecho civil', 'Casos y análisis sobre contratos, cumplimiento de sentencias y responsabilidad civil.'),
  ('responsabilidad-profesional', 'Responsabilidad profesional', 'Análisis de casos de responsabilidad médica y veterinaria.'),
  ('derecho-penal-y-digital', 'Derecho penal y digital', 'Noticias sobre litigación penal, tecnología y propiedad intelectual.'),
  ('derecho-publico', 'Derecho público', 'Recursos, procedimientos e intervenciones frente a actos de la administración.')
on conflict (slug) do nothing;

with edits(slug, title, description, keyword, category, related, related_label) as (values
  ('bosich-legal-vs-warner-bros', 'Warner Bros.: denuncia y derechos de autor', 'Qué significa que una causa esté en fase de denuncia y cómo se distinguen las materias de propiedad intelectual, señales protegidas y fraude informático.', 'denuncia por derechos de autor en Chile', 'derecho-penal-y-digital', '/servicios/derecho-digital', 'Conoce el área de Derecho digital'),
  ('responsabilidad-civil-animales-compania-coquimbo', 'Daño moral por pérdida de mascota en Coquimbo', 'Una demanda civil en Coquimbo plantea cómo se prueba el daño moral por la pérdida de un animal de compañía y qué deberes de guarda corresponde examinar.', 'daño moral por pérdida de un animal de compañía', 'derecho-civil', '/noticias/danos-tenencia-responsable-animales-lampa', 'Lee también sobre los deberes de cuidado en la tenencia de animales'),
  ('cumplimiento-civil-exhorto-santiago-penaflor', 'Exhorto civil en arrendamiento comercial', 'Un litigio entre Santiago y Peñaflor explica cómo se coordina el cumplimiento de una sentencia civil y qué puede hacer el tribunal exhortado.', 'exhorto para cumplir una sentencia civil', 'derecho-civil', '/servicios', 'Consulta las áreas de práctica del estudio'),
  ('danos-tenencia-responsable-animales-lampa', 'Tenencia de animales y daño moral en Lampa', 'En una demanda en tramitación en Lampa, qué deberes de control se discuten y qué prueba importa para reclamar daño moral por daños causados por un animal.', 'responsabilidad civil por daños causados por animales', 'derecho-civil', '/noticias/responsabilidad-civil-animales-compania-coquimbo', 'Lee el análisis sobre el daño moral por pérdida de un animal de compañía'),
  ('responsabilidad-contractual-atencion-veterinaria-quilpue', 'Responsabilidad veterinaria en Quilpué', 'Un juicio civil en Quilpué examina las obligaciones de la clínica veterinaria y cómo se distingue una condición preexistente del daño reclamado.', 'responsabilidad contractual por atención veterinaria', 'responsabilidad-profesional', '/noticias/responsabilidad-medica-estandar-cuidado-concepcion', 'Lee también sobre los estándares de cuidado y la prueba técnica'),
  ('responsabilidad-medica-estandar-cuidado-concepcion', 'Responsabilidad médica en Concepción', 'Un juicio civil en Concepción examina la lex artis, el estándar de cuidado profesional y el valor de la ficha clínica y los peritajes para probar un daño.', 'responsabilidad médica en Concepción', 'responsabilidad-profesional', '/noticias?categoria=responsabilidad-profesional', 'Ver más análisis sobre responsabilidad profesional'),
  ('cge-incendio-responsabilidad-civil-distribucion-electrica', 'Incendio y responsabilidad civil de CGE', 'Una demanda civil en trámite analiza el origen de un incendio, el deber de mantener la red eléctrica y la prueba del vínculo con los daños reclamados.', 'responsabilidad civil por incendio eléctrico', 'derecho-civil', '/noticias/copec-deber-seguridad-responsabilidad-civil-melipilla', 'Lee también sobre deberes de seguridad y responsabilidad civil'),
  ('copec-deber-seguridad-responsabilidad-civil-melipilla', 'Deber de seguridad en demanda contra COPEC', 'La demanda en Melipilla plantea cómo se analiza el deber de seguridad y la prueba del daño en sede contractual y extracontractual.', 'deber de seguridad y responsabilidad civil', 'derecho-civil', '/noticias/cge-incendio-responsabilidad-civil-distribucion-electrica', 'Lee también sobre causalidad y deberes de seguridad en un incendio'),
  ('orden-no-innovar-tesoreria-cae-parral-talca', 'Orden de no innovar por cobro del CAE en Talca', 'Qué alcance tuvo la medida cautelar decretada en un recurso de protección por el cobro administrativo del CAE en Parral, sin resolver aún el fondo.', 'orden de no innovar por cobro del CAE', 'derecho-publico', '/servicios/derechos-humanos', 'Servicios en acciones constitucionales'),
  ('bruno-fritsch-rescision-compraventa-vicios-redhibitorios', 'Vicios redhibitorios y rescisión en Concepción', 'Un fallo civil de Concepción ordenó restituciones por la rescisión de una compraventa. Conoce cómo se distinguen los vicios ocultos y la indemnización.', 'vicios redhibitorios en compraventa de vehículos', 'derecho-civil', '/noticias?categoria=derecho-civil', 'Ver más análisis de derecho civil'),
  ('danio-moral-accidente-transito-chillan', 'Daño moral por accidente de tránsito en Chillán', 'Un fallo civil de Chillán analiza el daño moral reclamado tras un accidente de tránsito y el alcance de la condena penal dentro del juicio civil.', 'indemnización por daño moral en accidente de tránsito', 'derecho-civil', '/noticias?categoria=derecho-civil', 'Ver más análisis sobre responsabilidad civil')
), targets as materialized (
  select p.*, e.title as next_title, e.description as next_description, e.keyword, c.id as next_category, e.related, e.related_label
  from public.news_posts p join edits e on e.slug = p.slug join public.news_categories c on c.slug = e.category
  where p.status = 'published' and p.deleted_at is null and coalesce(p.seo_title, '') = ''
    and p.content_html like '%<p>Fuentes jurídicas</p>%'
  for update of p
), backup as (
  insert into editorial_private.news_backup_20261220 (id, original)
  select p.id, to_jsonb(p) from public.news_posts p join targets t on p.id = t.id
  on conflict (id) do nothing
  returning id
)
update public.news_posts p set
  seo_title = t.next_title,
  meta_description = t.next_description,
  focus_keyword = t.keyword,
  og_title = t.next_title,
  og_description = t.next_description,
  category_id = coalesce(p.category_id, t.next_category),
  cover_image_url = coalesce(nullif(p.cover_image_url, ''), '/assets/site/services-hero.png'),
  content_html = regexp_replace(
    replace(t.content_html, '<p>Fuentes jurídicas</p>', '<h2>Fuentes jurídicas</h2>'),
    '<p>([^<>]+?) · (https://[A-Za-z0-9.-]+/[^<[:space:]"]+)</p>',
    '<p><a href="\2">\1</a></p>', 'g'
  ) || '<h2>Lectura relacionada</h2><p><a href="' || t.related || '">' || t.related_label || '</a></p>',
  updated_at = now()
from targets t join backup b on b.id = t.id
where p.id = t.id
returning p.slug, p.seo_title, p.category_id is not null as categorized, p.content_html like '%<a href="https://%' as sources_linked;

commit;

-- The previous editor encoded short subheadings between empty paragraphs.
-- Only touch the 11 backed-up articles, and skip rows edited after the SEO refresh.
with candidates as (
  select p.id, regexp_replace(
    regexp_replace(p.content_html,
      '(<p><br[[:space:]]*/?></p>)<p>([^<>]{5,135})</p>(?=<p><br[[:space:]]*/?></p>)',
      '\1<h2>\2</h2>', 'g'),
    '<p>([[:space:]]|<br[[:space:]]*/?>|&nbsp;)*</p>', '', 'g'
  ) as body
  from public.news_posts p
  join editorial_private.news_backup_20261220 b on b.id = p.id
  where p.status = 'published' and p.deleted_at is null
    and p.updated_at = b.saved_at
    and p.content_html like '%<h2>Lectura relacionada</h2>%'
)
update public.news_posts p
set content_html = c.body, updated_at = now()
from candidates c
where p.id = c.id and p.content_html is distinct from c.body
returning p.slug;

# Administrar Bosich Legal

- El buscador del panel (Ctrl/Cmd + K) lleva a páginas, campos de texto, SEO, noticias, categorías, servicios, miembros y propiedades. No indexa datos de solicitudes privadas.
- En Noticias, el listado tiene filtros y papelera. Cada publicación abre su propio editor con portada, formato, enlaces, categoría y vista previa SEO. Las URL publicadas se conservan.
- Si eliminas una categoría, sus publicaciones quedan sin categoría. El filtro público no cambia la URL canónica de las noticias.
- Ajustes concentra las redes, NexoAbogados y el pie de página. Apariencia permite cambiar colores, tipografía de títulos y logos y recuperar los valores originales.

## Producción

La migración 20261220032301_news_categories.sql crea las categorías con RLS y una relación opcional con las noticias. El script scripts/refresh-published-news.sql deja intactos los textos sobre el estado de los juicios, los enlaces permanentes y las fechas originales. Respalda las filas afectadas en el esquema privado editorial_private, completa SEO y categorías, convierte las referencias a hipervínculos y agrega portadas solo si faltan.

## Iniciar sesión con Vercel

Usar una app dedicada de tipo Authorization Code, restringida al equipo de Bosich Legal, con scopes openid y email, y el retorno exacto https://www.bosichlegal.cl/admin/api/vercel/callback.
Configurar en Vercel VERCEL_APP_CLIENT_ID, VERCEL_APP_CLIENT_SECRET y VERCEL_ADMIN_EMAILS (solo correos autorizados). No se piden permisos sobre proyectos ni se conservan tokens de Vercel. Sin las tres variables, el acceso habitual con usuario y clave permanece disponible.

# Blueprint — LILA MAKEUP STORE

Plan aprobado: `C:\Users\LENOVO\.claude\plans\eres-un-experto-en-scalable-map.md` · Spec del hero: `docs/prompt-maestro-hero.md` (+ ANEXO con valores medidos de Blendy).

## Objetivo
Tienda-vitrina interactiva de maquillaje (Túquerres, Nariño) con panel admin para la emprendedora. Pedidos por WhatsApp (+57 312 4477123, CONFIRMADO; el 321 de una publicación de IG es un error de ellos), pago Nequi 312 4477123 o efectivo. Hero con carrusel flotante de cajitas navideñas.

## Reglas de marca
- Logos: PNG originales sin alterar (`public/brand/`, md5 idéntico al original). El header solo los recorta con CSS (el PNG trae margen rosa).
- Paleta: vino #6C2132/#572737, malva #B16277/#AE6175, empolvado #D09296, fondo #FBDDE0, rosa #F4ACB6, amarillo #FFD815 solo acento.
- Fuentes: Fraunces (titulares) + Jost (etiquetas, mayúsculas, tracking .2em). Estrella de 4 puntas como adorno.
- DESVIACIÓN pendiente de OK del cliente: tema "malva" del hero usa #A24F66 (no #B16277) para dar 5.5:1 con texto blanco.

## Stack
Next 15 + TS 5 (¡NO TypeScript 7: rompe Next 15!) + Tailwind v4 + Supabase + motion. Sin más dependencias. Tests: `node --experimental-strip-types <archivo>`.

## Estado (commit 2b2c4e7; tsc, next build y 4 tests OK)
- [x] Fase 0: skill scrolltide-ai-studio instalada global (auditada), git, blueprint.
- [x] Fase 1: base, header + mega-menú + menú móvil, footer.
- [x] Fase 2 (código): `supabase/schema.sql`, `src/lib/{types,data}.ts`, semilla 41 productos `src/data/seed.ts` (sin fotos).
- [x] Fase 3: catálogo, categorías con filtros, ficha, bolsa -> WhatsApp, botón flotante, /cajitas, /nosotros provisional.
- [x] Fase 4 (con placeholders): hero en `src/components/hero/**`, montado en home. Demo solo en dev (`hero-demo`, `demo-items.ts`).
- [x] Fase 5 (código): admin en `src/app/admin/**`. SIN probar en vivo (falta Supabase).
- [x] Auditorías 1 y 2 aplicadas (agente global `~/.claude/agents/auditor-web.md`).
- [ ] Supabase real: proyecto + schema.sql + usuario admin + .env.local (URL y anon key). Luego probar admin y RLS de punta a punta e "Importar catálogo".
- [ ] Emparejar 104 fotos de `Fotos catálogo Lila/` con productos (excluir IMG_0335, marca de agua ajena) y subirlas.
- [ ] Hojas 2x2 de cajitas y llaveritos con Google Flow (sesión ya confirmada, proyecto 9174ae71-f222-4a4d-a1a5-3adfeffc1a7b). PEDIR OK con prompts y cantidad antes de gastar créditos.
- [ ] Fase 6: textos de Nosotros reales, FAQ entregas/pagos, SEO (metadatos, OG, sitemap).
- [ ] Fase 7: Vercel + dominio (pedir confirmación antes de publicar).
- [ ] Tercera auditoría breve del hero tras el último rediseño; Lighthouse (no instalado: pedir permiso).

## Datos de IG (material-ig/, ignorado por git; info.md con [LITERAL]/[INFERIDO])
- Cajitas: "dulce encanto", "esplendor", "brillo de Navidad" (contenido inferido de fotos; SIN precios; portadas dicen "contenido generado con IA").
- Llaveritos: peluches Hug Teddy (Majikal) con bálsamo, 39.000. Destacada única: "Catálogo".
- No existe en IG: precios de cajitas, entregas (zonas/costos), horarios, historia de la emprendedora. Pedir a la clienta.
- Dudoso: rubor en barra a 39.000 vs 28.000 (marca por confirmar).

## Conocido / pendiente técnico
- Hero a 844x390 (teléfono horizontal): el selector cae ~89px bajo el pliegue. Rediseño específico pendiente.
- "Más vendidos" = destacados y luego recientes (no hay ventas reales). Confirmar regla.
- Líneas de cajita en la bolsa apuntan a slug "cajitas" (no hay página por cajita).
- Palabra gigante en móvil queda tapada por la cajita (así lo pide Blendy); revisar con arte real.
- Importar catálogo deja stock 10 y publicado; decidir si arrancan agotados.

## Intentos fallidos — no repetir
- `typescript@^7` (default de npm) rompe `next.config.ts`/build de Next 15: usar `typescript@5`.
- Resumir una spec larga en un doc para los agentes pierde tablas medidas: pasar los valores exactos.
- Varios agentes con la misma sesión de agent-browser se pisan: cada uno usa `--session <nombre>`.
- `next build` mientras corre `next dev` pisa `.next`: parar el dev server antes.

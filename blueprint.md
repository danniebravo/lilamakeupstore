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

## Estado (tsc, 4 tests y `next build` OK)
- [x] Fases 0-5 en código: base, header/mega-menú, catálogo, ficha, bolsa -> WhatsApp, /cajitas, hero (con placeholders), admin.
- [x] Auditorías 1 y 2 aplicadas (agente global `~/.claude/agents/auditor-web.md`).
- [x] Supabase creado (https://uqcdjcbslrptmlpilylb.supabase.co), `schema.sql` corrido + GRANTs, `.env.local` puesto (ignorado por git). Tablas vacías.
- [x] Fotos: 95 fotos en 36 de 41 productos (`public/productos/`, campo `fotos` en seed; mapa en `docs/fotos-map.md`).
- [x] Descripciones del PDF de la clienta en `src/data/descripciones.ts` (32 productos); precios de rubores corregidos (barra 39, dúo 48, cremoso 28, compacto 40). Detalle en `docs/datos-clienta.md`.
- [x] SEO: metadatos por página, OG, sitemap, robots. FAQ en /nosotros (envíos y horario salen de Ajustes). Cron diario `/api/ping` (vercel.json) para que Supabase no se pause.
- [x] Hojas de Flow descargadas en `material-ig/flow/` (JPEG con extensión .png, 2048px).
- [ ] Usuario admin en Supabase (lo crea la usuaria en el panel: dannie.sft@gmail.com, Auto confirm) y APAGAR "Allow new users to sign up" (si no, cualquiera se registra y edita el catálogo: las policies dan todo a `authenticated`). Luego probar admin e "Importar catálogo" de punta a punta.
- [x] Fondos quitados con rembg (modelo isnet-general-use, venv fuera del repo en el scratchpad) -> `material-ig/flow/transparente/<hoja>.png` + previas sobre vino. Revisadas: llaveritos, brillo-navidad, esplendor (limpias). dulce-encanto sin revisar.
- [x] Hojas v2 regeneradas en Flow (dulce-encanto: spray "LLUVIA" legible; esplendor: con caja "Cajita Esplendor") y sin fondo -> `public/hero/` (1536px). 3 cajitas en `supabase/hero.sql` (sin precio: "Precio por WhatsApp"). La usuaria debe correr hero.sql en Supabase. Detalles menores: la caja de esplendor trae "ATENEA" en la cinta (heredado del estilo de brillo-navidad) y el texto del frasco Bloom Esplendor sale algo torcido. Affinity MCP sigue dando "Session not initialized".
- Flow: el MCP controla SU Chrome (puerto 9333). Si la usuaria tiene Flow abierto en su Chrome normal falla con "Could not reach the shared Flow Chrome": cerrar esas ventanas y llamar flow_start_login; la usuaria debe decir con sus palabras que inició sesión ella misma, tiene membresía y créditos.
- [ ] Hero con arte real (necesita fondos quitados), revisar 844x390 y tercera auditoría; Lighthouse con chrome-devtools (sin instalar).
- [x] GitHub: https://github.com/danniebravo/lilamakeupstore (público, rama main). Vercel: proyecto `lila-makeup-store` (cuenta danniesft-7338), envs de Supabase cargadas, desplegado en PRODUCCIÓN con CLI (https://lila-makeup-store.vercel.app). Sin integración git->Vercel todavía. El token de Vercel se pegó en el chat: pedirle revocarlo; no guardarlo en archivos.
- [ ] Pendientes de la clienta: correo de la dueña, precios y contenido de cajitas, zonas/costos de entrega, horarios, historia, 5 productos sin foto, 6 fotos dudosas y 4 productos propuestos (docs/datos-clienta.md), marca del rubor en barra.

## Datos de IG (material-ig/, ignorado por git; info.md con [LITERAL]/[INFERIDO])
- Cajitas: "dulce encanto", "esplendor", "brillo de Navidad" (contenido inferido de fotos; SIN precios; portadas dicen "contenido generado con IA").
- Llaveritos: peluches Hug Teddy (Majikal) con bálsamo, 39.000.
- No existe en IG: precios de cajitas, entregas (zonas/costos), horarios, historia. El Canva solo dice "consulta costos y tiempos al pedir".

## Conocido / pendiente técnico
- Hero a 844x390: el selector cae ~89px bajo el pliegue.
- "Más vendidos" = destacados y luego recientes (no hay ventas reales). Confirmar regla.
- Líneas de cajita en la bolsa apuntan a slug "cajitas" (no hay página por cajita).
- Palabra gigante en móvil queda tapada por la cajita (así lo pide Blendy); revisar con arte real.
- Importar catálogo deja stock 10 y publicado; decidir si arrancan agotados.
- Canva repite el título "Rubor cremoso en barra Collection" en 2 páginas: que la clienta confirme precio de cada uno.

## Intentos fallidos — no repetir
- `typescript@^7` (default de npm) rompe `next.config.ts`/build de Next 15: usar `typescript@5`.
- Resumir una spec larga en un doc para los agentes pierde tablas medidas: pasar los valores exactos.
- Varios agentes con la misma sesión de agent-browser se pisan: cada uno usa `--session <nombre>`.
- `next build` mientras corre `next dev` pisa `.next`: parar el dev server antes.
- Supabase nuevo no da permisos de tabla a `anon`/`authenticated`: hacen falta los GRANT (ya en schema.sql).
- Flow: el id local del proyecto NO es el de Flow. Proyecto real: https://flow.google.com/project/68d5a9b0-4d7d-419b-9f28-a2300a6d08c8. `flow_open_project` con el id local sobrescribe la URL guardada.
- Flow: una hoja con 4 productos distintos y una referencia ambigua repite la hoja anterior (esplendor salió como dulce-encanto). Describir cada objeto aparte y usar su propia referencia; no pedir caja + productos si la referencia no muestra una caja cerrada.
- Affinity MCP: "Session not initialized" aunque se reconecte con /mcp, desde subagente y desde la sesión principal. No insistir sin reiniciar Affinity.
- Servidor dev + build + agentes en paralelo agotan la memoria: Claude Code mata el dev server.

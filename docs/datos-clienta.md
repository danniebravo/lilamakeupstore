# Datos de la clienta (cruce PDF + Canva + Linktree)

Fuentes: PDF "Descripciones productos Lula makeup" (typo de ellos), catálogo Canva (texto extraído del HTML: 47 páginas de imagen con texto embebido), Linktree `linktr.ee/lilaa_makeupstore` (solo enlaza al catálogo, WhatsApp e IG; sin precios).

## Precios
Todos los precios de la semilla coinciden con el Canva. Cambios hechos en `seed.ts`:
- Rubor cremoso en barra Collection (Atenea): 39.000 -> 28.000; flag `revisar` quitado.
- Rubor en barra (marca por confirmar): 28.000 -> 39.000. Sigue con `revisar`, ahora solo por la marca (el PDF trae "Atenea Rubor Sublime - Barra", probable pero no seguro). Se mantuvo "Por confirmar" para no cambiar el slug.
- Dúo Allure rubor crema y compacto: 48.000, flag quitado (Canva y clienta coinciden).
- Rubor compacto Sublime 40.000: sin cambio.
Regla aplicada: nombres de la clienta (rubor en barra 39.000, cremoso 28.000, dúo 48.000, compacto 40.000) son productos distintos. El texto del Canva repite el título "Rubor cremoso en barra Collection" en dos páginas, por eso el emparejamiento se resolvió con los nombres que confirmó ella. Conviene que lo ratifique mirando las dos páginas.
No se renombró ningún producto.

## PDF vs semilla
Descripciones asignadas: 32 productos (`src/data/descripciones.ts`). El PDF no trae precios ni modo de uso.
Entradas del PDF sin producto en la semilla:
- Atenea Rubor Sublime - Barra (candidato: "Rubor en barra", marca por confirmar)
- Atenea Rubor Cuadrado Sublime
- Atenea Rubor 1st Scene
- Bloomshell Bloom Blushy, ref. 3 Sol de Tarde
Coincidencias dudosas:
- "Majikal Polvo Suelto Glowy - Grande" asignado a "Polvo suelto tamaño regular" (el Canva dice Regular).
- "Atenea Iluminador Sublime - Afterglow" asignado a "Iluminador efecto húmedo Sublime" (tono 01 en el Canva).
- "Prosa Pestañinas" (varios estilos) asignado a "Pestañina" Prosa 20.000; el PDF la lista bajo Accesorios.
- "Lip Balm con Péptidos" = Peptide Lipbalm.
Productos de la semilla sin descripción en el PDF: Corrector Pure Cover, Bloom Filter Premium, Dúo Allure rubor, Rubor cremoso Collection, Rubor en barra, Hug Teddy, Gloss Dolce Destello, Gloss Esplendor, Perfume capilar mini.

## Propuestas (NO agregadas a la semilla; el Canva no los trae, sin precio)
| Producto | Marca | Precio | Foto |
|---|---|---|---|
| Compactos dorados "JSL" | JSL (?) | sin dato | IMG_0299 |
| Labial de barra plateado Ref 1 Nude / 2 Cherry / 3 Petal | sin dato | sin dato | IMG_0336, IMG_0338 |
| Polvo con borla | Bloomshell | sin dato | IMG_0290 (podría ser Bloom Filter o Bloom x2) |
| Paleta dorada | Atenea (Essential?) | sin dato (Essential: 49.000) | IMG_0352 |
| Extreme Fix 250 ml | Naba | sin dato (el fijador Naba 60 ml es 26.000) | IMG_0370 |
| Bloom Blushy ref. 3 Sol de Tarde (del PDF) | Bloomshell | sin dato | sin foto |

## Para Nosotros / FAQ
Del Canva (página "Información de compra", literal):
- "MEDIOS DE PAGO: Nequi (312 4477123)"
- "¿CÓMO REALIZAR TU PEDIDO? Elige tus productos, consulta disponibilidad y contáctame para confirmar tu compra."
- "ENTREGAS Y ENVÍOS: Consulta las opciones, costos y tiempos de entrega al realizar tu pedido." (sin zonas, costos ni tiempos concretos: pedirlos)
- Cierre: "Contáctame y realiza tu pedido! +57 312 4477123"; "¡Gracias por elegir LILA!"
- Varios productos dicen "Todos los tonos disponibles" / "Todas disponibles".
Linktree: bio "Aquí encuentras el catálogo", botones WhatsApp, Instagram y Catálogo. Cuenta creada en diciembre de 2026.
Horarios e historia: no aparecen en ninguna fuente. Siguen pendientes.

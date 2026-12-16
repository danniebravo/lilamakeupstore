# Prompt maestro del hero — Cajitas Lila

Fusión de los prompts de Motion Sites Blendy (barrido, hojas 2x2, capas) y Aero Drift (temas, nombre gigante, selector, bolsa). Se implementa en Fase 4.

Se guarda tal cual en `docs/prompt-maestro-hero.md` y es la especificación de la Fase 4.

**Qué se toma de cada referencia**
- De **Blendy**: el marco de diseño de 1440×900 con la unidad `--u`, las hojas de recortes 2×2 (que nunca se separan en archivos), las 7 piezas flotando en capas (word, shadow, producto, items, corner) con las 2 de las esquinas desenfocadas, las sombras de piso, el bob individual de cada pieza, el barrido de 970 ms con la tabla de cobertura medida y el paralaje de entrada, y el layout móvil.
- De **Aero Drift**: las variables de color registradas con `@property` (el tema se desliza en 1.1 s), el nombre gigante que cambia letra por letra con máscara, el panel de producto arriba a la derecha, el selector de miniaturas con píldora "Elegir", la animación de la cajita volando a la bolsa, el paralaje según el mouse con inclinación 3D, el float con seno y la intro en una sola timeline.
- **Lo que se descarta**: el paso de slide con la rueda del mouse (el hero está arriba de una página que hace scroll), el nav propio del hero (se usa el header del sitio con su mega-menú), el logo en texto (va el PNG original), la estética de consola de videojuego (hexágonos, X/Y/B), los "member points" y el proxy `images.higgs.ai`.

### 1. Marco y montaje
- Componente cliente de React `HeroShowcase` (sin librerías: WAAPI + `requestAnimationFrame`). Los datos llegan como props desde la tabla `showcase` de Supabase.
- Alto del hero: `100svh` menos la barra de anuncio y el header. La página sigue con scroll debajo. El stage tiene `overflow:hidden`; el body nunca se bloquea.
- Unidad: `u = min(anchoHero/1440, altoHero/900)`. El marco de 1440×900u va centrado y el color de fondo llena todo el hero.
- Capas de abajo arriba: fondo → palabra → sombras → items → cajita → esquinas → UI del hero.

### 2. Temas (solo la paleta de la marca)
Se registran con `@property` (`syntax:'<color>'`) seis variables: `--bg`, `--bgDeep`, `--word`, `--ink`, `--accent`, `--sh`. Se animan en 1.1 s con `cubic-bezier(.45,0,.25,1)`. Fondo del stage: `--bg` plano, con un `radial-gradient(60% 40% at 50% 62%, color-mix(--bgDeep 35%), transparent)` debajo de la cajita. Todas las sombras usan `color-mix(in srgb, var(--sh) N%, transparent)`.

| Tema | bg | bgDeep | word | ink | accent | sh |
|---|---|---|---|---|---|---|
| Rosa | #F4ACB6 | #D09296 | #FFFFFF | #6C2132 | #FFD815 | #6C2132 |
| Malva | #B16277 | #6C2132 | #FBDDE0 | #FFFFFF | #FFD815 | #3A0E18 |
| Empolvado | #D09296 | #AE6175 | #FFFFFF | #572737 | #FFD815 | #572737 |
| Vino (oscuro) | #6C2132 | #3A0E18 | #F4ACB6 | #FBDDE0 | #FFD815 | #1A0509 |
| Blush | #FBDDE0 | #F4ACB6 | #F4ACB6 | #6C2132 | #B16277 | #6C2132 |

Cada fila de `showcase` elige uno de estos temas desde el admin; no se aceptan colores libres. Se valida que el contraste de `ink` sobre `bg` sea de al menos 4.5:1.

### 3. Assets: hoja 2×2 por cajita
- Archivo WebP de 2048×2048 con transparencia. Celda arriba-izquierda: **la cajita real**. Las otras 3 celdas: productos que trae esa cajita (por ejemplo labial, gloss, esponja).
- Las bboxes `[x,y,w,h]` de cada celda **se detectan solas en el admin**: al subir la hoja, un canvas recorre el alfa de cada cuadrante y guarda el JSON. La admin no mide nada.
- El recorte se hace como en Blendy: `s = W/bw`, `background-size: 2048s`, `background-position: -bx·s -by·s`.
- **Prompt de Nano Banana Pro** (la referencia es la foto real de la cajita y de su contenido; nunca se inventa el producto): "Hoja de 2048×2048 dividida en una cuadrícula invisible de 2×2, fondo blanco plano #FFFFFF. Arriba a la izquierda: la caja de regalo exactamente como en la referencia (empaque, colores, stickers y logo sin cambios), en vista 3/4, con luz suave de estudio. Arriba a la derecha, abajo a la izquierda y abajo a la derecha: un producto de la referencia en cada celda, aislado y entero, con 10 % de margen, sin sombras y sin texto." Después se quita el fondo (Higgsfield `remove_background`) y se exporta a WebP. **Se pide confirmación para cada generación y para cada quitado de fondo.**
- Placeholder hasta que lleguen las fotos: una hoja SVG/PNG con una caja de regalo simple en la paleta y estrellas de 4 puntas como items. Va marcada como placeholder.

### 4. Posiciones (marco 1440×900, sacadas de la slide Berry de Blendy)
- Cajita: x 500, y 268, w 440 (el alto sigue la proporción de la bbox). La base queda sobre y≈708.
- Las 4 sombras de piso son iguales a las de Blendy (345/650/170/24 · 720/708/320/30 · 1318/638/160/22 · 1045/760/150/22).
- 7 slots fijos para los items: los 5 de Blendy-Berry en la capa items y los 2 desenfocados (`blur 9u`) en la capa corner. Asignación por defecto: [item2, item3, item1, item1, item2 | corner: item1, item3], con las rotaciones y espejos de la tabla Berry. La admin no edita coordenadas.
- Palabra gigante (nombre corto de la cajita, por ejemplo "Glow", "Cherry", "Noel"): **Fraunces 900**, con el mismo algoritmo de Blendy (445 px por defecto, se encoge si pasa de 1330 de ancho de tinta, línea de mayúsculas en y 403.5), en color `--word`. Cada letra va en su propio `.ch` dentro de una máscara (como en Aero).

### 5. UI del hero (Jost; las medidas en `--n` como en Blendy)
- Arriba a la derecha, el **panel de cajita** (Aero): una estrella de 4 puntas con el número "01" de la cajita, el nombre completo de la cajita en Fraunces 25n, y "EDICIÓN NAVIDAD · N PRODUCTOS" en Jost 12n con tracking .16em. Debajo, 3 filas "Incluye", cada una con la **miniatura recortada del item de la hoja**, su nombre y su tono.
- Arriba a la izquierda, la urgencia: "Quedan N" si el stock es de 5 o menos, o "Agotada" si es 0. Sale del stock real.
- Abajo al centro, el **selector** (Aero): flechas en círculo, un riel de miniaturas (que muestra la cajita de cada hoja) y la píldora "Elegir" deslizándose con WAAPI en 750 ms. En escritorio se ven hasta 5 miniaturas.
- Abajo a la derecha, el **precio en COP** (`Intl.NumberFormat('es-CO')`) junto al CTA "Agregar a la bolsa", con el texto que rueda como en Atenea, más un enlace "Ver cajita". Si está agotada: "Avísame por WhatsApp" con el mensaje ya armado.
- Abajo a la izquierda, una descripción de 2 líneas.
- Botón de pausa visible del autoplay (WCAG 2.2.2).

### 6. Cambio de cajita
- El **barrido de Blendy** se respeta tal cual: 970 ms con la tabla de cobertura y smoothstep, clip-path según la dirección, deriva de −0.14 del marco y paralaje de entrada con factores word .40, shadow .30, cajita .15, items .55, corner .75, `easeOutQuad` desde t=0.5.
- Al mismo tiempo: las variables del tema se deslizan, los textos del panel salen por arriba y entran desde abajo (260/420 ms), y las letras de la palabra entrante suben desde `translateY(105%)` en 820 ms con 34 ms de escalonado.
- Los clics durante una transición se encolan (una sola en cola, como en Aero).
- Al llegar al final, vuelve a la primera.

### 7. Movimiento en reposo y paralaje
- Cada item hace el bob de Blendy: ±7u y ±3°, con una duración al azar entre 3.2 y 5 s y un delay negativo.
- La cajita flota como en Aero: `sin` con periodo de 4.2 s, −7u. La sombra de abajo escala `1 + bob·0.05`.
- Solo con `pointer:fine`: suavizado `m += (t−m)·0.07`. La cajita usa `rotateY(mx·9deg) rotateX(−my·5deg)`. Las capas se desplazan por profundidad: word 14, items 10, corner 18, UI 6.

### 8. Agregar a la bolsa
Animación de Aero: una copia de la cajita vuela por una curva Bézier cuadrática hasta el **icono de la bolsa del header**, en 950 ms. Al llegar, el badge de la bolsa hace pop y se abre un toast "Cajita agregada". La acción usa el mismo `addToCart` del Context del carrito.

### 9. Intro, controles y accesibilidad
- **Intro**: las letras suben, la cajita cae y se asienta (1500 ms, delay 380), las capas entran con los offsets de paralaje de Blendy y la UI aparece escalonada (fade-up de 14n). Hay un failsafe a los 3 s. Arranca cuando están listas las fuentes y la primera hoja.
- **Autoplay**: cada 5 s. Se pausa con hover, foco, pestaña oculta, interacción (6 s) o el botón de pausa.
- **Controles**: flechas, miniaturas, ←/→ cuando el hero tiene foco, y swipe de más de 45 px en horizontal.
- **Accesibilidad**: `<section aria-roledescription="carrusel" aria-label="Cajitas de navidad">`, slides con `aria-hidden` cuando no están activas, una región `aria-live="polite"` que anuncia el nombre y el precio, botones con etiqueta en español y objetivos táctiles de 44 px o más.
- **Reduced motion**: sin barrido, sin bob, sin intro ni paralaje. El cambio es instantáneo y el autoplay queda apagado.

### 10. Móvil (≤ 820 px o pantalla vertical)
- La escena usa `u = min(w/640, (h−260)/620)`, como en Blendy. Se ven la cajita, los items interiores y la palabra al 92 % del ancho visible.
- Debajo, en una sola columna: nombre + precio + CTA a todo el ancho, y un riel con 4 miniaturas. El panel "Incluye" pasa a una fila de 3 miniaturas pequeñas.
- La página hace scroll normal y nada se desborda en horizontal.

### 11. Rendimiento
- La primera hoja carga con `fetchpriority="high"` y las demás con `requestIdleCallback` después de la intro.
- Hojas en WebP con calidad 85 y un máximo de unos 350 KB. Si la ventana mide menos de 820 px, se sirve una versión de 1024.
- Sin three.js.

### 12. Archivos
- `src/components/hero/HeroShowcase.tsx`
- `src/components/hero/hero-showcase.css`
- `src/components/hero/hero-data.ts` (marco, slots, tabla de cobertura, temas)
- `src/lib/sheet-bbox.ts`: detección de bboxes, reutilizada en el admin.
- Test con assert de `cover()` (que sea monótona, que dé 0 en 0 y 1 en 1) y de la matemática del recorte.


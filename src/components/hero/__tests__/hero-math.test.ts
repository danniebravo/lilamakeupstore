// Ejecutar: node --experimental-strip-types src/components/hero/__tests__/hero-math.test.ts
// La extensión .ts en el import es necesaria para Node; tsc la marca (TS5097), por eso el @ts-expect-error.
// @ts-expect-error TS5097: Node strip-types exige la extensión .ts
import { cover, recorte, temaValido, TEMAS, contraste } from "../hero-data.ts";
// @ts-expect-error TS5097: Node strip-types exige la extensión .ts
import { bboxesDeAlfa } from "../../../lib/sheet-bbox.ts";
import assert from "node:assert/strict";

// cover: 0 en 0, 1 en 1, monótona y los puntos medidos del anexo A
assert.equal(cover(0), 0);
assert.equal(cover(1), 1);
assert.ok(Math.abs(cover(0.583) - 0.55) < 1e-9);
assert.ok(Math.abs(cover(0.62) - 0.825) < 1e-9);
let previo = -1;
for (let i = 0; i <= 1000; i++) {
  const c = cover(i / 1000);
  assert.ok(c >= previo, `cover no es monótona en t=${i / 1000}`);
  assert.ok(c >= 0 && c <= 1, "cover fuera de [0,1]");
  previo = c;
}
assert.equal(cover(-5), 0);
assert.equal(cover(5), 1);

// recorte: s = W/bw, fondo = 2048·s, posición = -b·s
const r = recorte({ x: 1024, y: 0, w: 1024, h: 512 }, 512);
assert.equal(r.s, 0.5);
assert.equal(r.ancho, 512);
assert.equal(r.alto, 256);
assert.equal(r.tamanoFondo, 1024);
assert.equal(r.posX, -512);
assert.equal(r.posY, 0);

// Contraste: ink sobre bg >= 4.5 en los cinco temas de la marca
for (const t of Object.keys(TEMAS) as (keyof typeof TEMAS)[]) {
  assert.ok(temaValido(t), `tema ${t} no cumple 4.5:1 (${contraste(TEMAS[t].ink, TEMAS[t].bg).toFixed(2)})`);
}
assert.ok(Math.abs(contraste("#000000", "#FFFFFF") - 21) < 0.01);

// Textos pequeños (incluye, selector, estrella) en 4.5:1 y palabra gigante en 3:1 (decorativa).
// Rosa y empolvado quedan con la palabra blanca por diseño: 1.84 y 2.55, marcada aria-hidden.
assert.ok(contraste(TEMAS.blush.word, TEMAS.blush.bg) >= 3, "palabra blush bajo 3:1");
// Número de la estrella y texto de la píldora: #6C2132 sobre el acento de cada tema.
for (const t of Object.keys(TEMAS) as (keyof typeof TEMAS)[]) {
  assert.ok(contraste("#6C2132", TEMAS[t].accent) >= 4.5, `estrella/píldora ${t}`);
}

// bboxes por cuadrante sobre una imagen 4x4 (cuadrantes de 2x2)
const alfa = new Uint8Array(16);
alfa[0] = 255; // sup-izq, (0,0)
alfa[1 * 4 + 3] = 9; // sup-der, (3,1)
alfa[3 * 4 + 0] = 9; // inf-izq, (0,3)
const cajas = bboxesDeAlfa(alfa, 4, 4);
assert.deepEqual(cajas[0], { x: 0, y: 0, w: 1, h: 1 });
assert.deepEqual(cajas[1], { x: 3, y: 1, w: 1, h: 1 });
assert.deepEqual(cajas[2], { x: 0, y: 3, w: 1, h: 1 });
assert.deepEqual(cajas[3], { x: 2, y: 2, w: 2, h: 2 }); // vacío: cuadrante completo

console.log("hero-math: OK");

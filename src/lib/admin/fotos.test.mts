import assert from "node:assert/strict";
import { dimensionesEscaladas, etiquetaFoto, moverItem } from "./fotos.ts";

assert.deepEqual(moverItem(["a", "b", "c"], 0, 2), ["b", "c", "a"]);
assert.deepEqual(moverItem(["a", "b", "c"], 2, 0), ["c", "a", "b"]);
assert.deepEqual(moverItem(["a", "b", "c"], 1, 1), ["a", "b", "c"]);
const original = ["a", "b"];
assert.equal(moverItem(original, 0, 5), original, "índice fuera de rango devuelve la misma lista");
assert.deepEqual(original, ["a", "b"], "no muta el arreglo original");

assert.deepEqual(dimensionesEscaladas(3200, 1600, 1600), { w: 1600, h: 800 });
assert.deepEqual(dimensionesEscaladas(800, 600, 1600), { w: 800, h: 600 }, "no agranda");
assert.deepEqual(dimensionesEscaladas(1000, 3000, 1600), { w: 533, h: 1600 });

assert.equal(etiquetaFoto(0), "Principal");
assert.equal(etiquetaFoto(1), "Al pasar el mouse");
assert.equal(etiquetaFoto(4), "Foto 5");

console.log("fotos.test: ok");

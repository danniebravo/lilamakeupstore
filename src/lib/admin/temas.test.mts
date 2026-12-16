import assert from "node:assert/strict";
import { TEMAS, contraste, temaCumple, type Tema } from "./temas.ts";

assert.equal(Math.round(contraste("#000000", "#FFFFFF") * 100) / 100, 21);
assert.equal(contraste("#6C2132", "#FBDDE0"), contraste("#FBDDE0", "#6C2132"));

// Malva (#FFFFFF sobre #B16277) queda en 4.30:1: no cumple y la admin no lo deja elegir.
const cumplen = (Object.keys(TEMAS) as Tema[]).filter(temaCumple).sort();
assert.deepEqual(cumplen, ["blush", "empolvado", "rosa", "vino"]);

console.log("temas.test: ok");

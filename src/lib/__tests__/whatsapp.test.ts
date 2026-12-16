// Ejecutar: node --experimental-strip-types src/lib/__tests__/whatsapp.test.ts
import assert from "node:assert/strict";

const { waLink, buildOrderMessage: build, WA_NUMERO_DEFAULT } = (await import(
  new URL("../whatsapp.ts", import.meta.url).href
)) as typeof import("../whatsapp");

// Intl es-CO separa el signo con un espacio no separable; se normaliza para comparar
const norm = (s: string) => s.replace(/ /g, " ");
const buildOrderMessage = (...a: Parameters<typeof build>) => norm(build(...a));

// Un ítem sin tono
const uno = buildOrderMessage([{ nombre: "Polvo suelto Banana", precio: 16000, qty: 1 }]);
assert.ok(uno.includes("• 1 × Polvo suelto Banana — $ 16.000 c/u = $ 16.000"));
assert.ok(uno.includes("Total: $ 16.000"));
assert.ok(!uno.includes("tono"));

// Varios ítems, con tono y cantidad; subtotal por línea y total
const varios = buildOrderMessage(
  [
    { nombre: "Base líquida 1st Scene", tono: "2", precio: 58000, qty: 2 },
    { nombre: "Corrector Pure Cover 6 g", tono: "03", precio: 32000, qty: 1 },
  ],
  { nombre: "Ana", zona: "Túquerres centro" },
);
assert.ok(varios.includes("• 2 × Base líquida 1st Scene (tono 2) — $ 58.000 c/u = $ 116.000"));
assert.ok(varios.includes("• 1 × Corrector Pure Cover 6 g (tono 03) — $ 32.000 c/u = $ 32.000"));
assert.ok(varios.includes("Total: $ 148.000"));
assert.ok(varios.includes("Nombre: Ana"));
assert.ok(varios.includes("Barrio o ciudad: Túquerres centro"));

// Sin datos de cliente no se agregan líneas vacías
assert.ok(!uno.includes("Nombre:"));
assert.ok(!uno.includes("Barrio"));

// Caracteres especiales: el enlace se codifica y se decodifica igual
const especial = 'Ñandú & café 100% + "¿sí?"\nlínea 2';
const link = waLink(WA_NUMERO_DEFAULT, especial);
assert.equal(link, `https://wa.me/573124477123?text=${encodeURIComponent(especial)}`);
assert.equal(decodeURIComponent(link.split("?text=")[1]), especial);
assert.ok(!link.slice(link.indexOf("?text=")).includes("&"), "el & debe ir codificado");

// El número se limpia de espacios, signos y guiones
assert.ok(waLink("+57 312-4477123", "hola").startsWith("https://wa.me/573124477123?"));

console.log("whatsapp.test.ts: OK");

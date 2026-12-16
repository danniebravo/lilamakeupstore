// Sin imports en runtime: el test corre con `node --experimental-strip-types`, que no resuelve "@/" ni imports sin extensión.
// Por eso el formato de moneda va aquí y no se importa cop() de types.ts.

export const WA_NUMERO_DEFAULT = "573124477123";

export type LineaPedido = { nombre: string; tono?: string; precio: number; qty: number };

const pesos = (n: number) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);

export function waLink(numero: string, texto: string): string {
  return `https://wa.me/${numero.replace(/\D/g, "")}?text=${encodeURIComponent(texto)}`;
}

export function buildOrderMessage(items: LineaPedido[], datos: { nombre?: string; zona?: string } = {}): string {
  const lineas = items.map((l) => {
    const nombre = l.tono ? `${l.nombre} (tono ${l.tono})` : l.nombre;
    return `• ${l.qty} × ${nombre} — ${pesos(l.precio)} c/u = ${pesos(l.precio * l.qty)}`;
  });
  const total = items.reduce((s, l) => s + l.precio * l.qty, 0);
  const texto = ["Hola LILA, quiero hacer este pedido:", "", ...lineas, "", `Total: ${pesos(total)}`];
  if (datos.nombre?.trim()) texto.push(`Nombre: ${datos.nombre.trim()}`);
  if (datos.zona?.trim()) texto.push(`Barrio o ciudad: ${datos.zona.trim()}`);
  return texto.join("\n");
}

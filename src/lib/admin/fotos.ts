// Funciones puras (moverItem, dimensionesEscaladas, etiquetaFoto) y utilidades de navegador (canvas).

// Devuelve una copia con el elemento de `desde` movido a `hasta`. Índices inválidos: lista igual.
export function moverItem<T>(arr: T[], desde: number, hasta: number): T[] {
  const fuera = (i: number) => i < 0 || i >= arr.length;
  if (desde === hasta || fuera(desde) || fuera(hasta)) return arr;
  const copia = arr.slice();
  const [item] = copia.splice(desde, 1);
  copia.splice(hasta, 0, item);
  return copia;
}

export function dimensionesEscaladas(w: number, h: number, maxLado: number) {
  const k = Math.min(1, maxLado / Math.max(w, h));
  return { w: Math.max(1, Math.round(w * k)), h: Math.max(1, Math.round(h * k)) };
}

export function etiquetaFoto(i: number) {
  return i === 0 ? "Principal" : i === 1 ? "Al pasar el mouse" : `Foto ${i + 1}`;
}

export function cargarImagen(archivo: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("No se pudo leer esa imagen. Prueba con otra foto."));
    img.src = URL.createObjectURL(archivo);
  });
}

// WebP a máx. ~1600 px de lado. Navegadores sin codificador WebP devuelven PNG: se acepta.
export async function comprimirAWebP(archivo: File, maxLado = 1600, calidad = 0.85): Promise<Blob> {
  const img = await cargarImagen(archivo);
  const { w, h } = dimensionesEscaladas(img.naturalWidth, img.naturalHeight, maxLado);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Este navegador no puede preparar la foto.");
  ctx.drawImage(img, 0, 0, w, h);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", calidad));
  if (!blob) throw new Error("No se pudo preparar la foto. Prueba con otra.");
  return blob;
}

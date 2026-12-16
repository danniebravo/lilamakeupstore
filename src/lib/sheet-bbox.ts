import type { Caja } from "../components/hero/hero-data";

// Bbox del alfa de cada cuadrante, en orden sup-izq, sup-der, inf-izq, inf-der (píxeles de la hoja).
export function bboxesDeAlfa(alfa: ArrayLike<number>, ancho: number, alto: number): Caja[] {
  const mx = ancho / 2;
  const my = alto / 2;
  return [
    [0, 0],
    [mx, 0],
    [0, my],
    [mx, my],
  ].map(([x0, y0]) => {
    let minX = Infinity, minY = Infinity, maxX = -1, maxY = -1;
    for (let y = y0; y < y0 + my; y++) {
      for (let x = x0; x < x0 + mx; x++) {
        if (alfa[y * ancho + x] > 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < 0) return { x: x0, y: y0, w: mx, h: my };
    return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
  });
}

// Se usa en el admin al subir la hoja: el canvas lee el alfa de cada cuadrante.
export function detectSheetBboxes(img: CanvasImageSource & { width: number; height: number }): Caja[] {
  const c = document.createElement("canvas");
  c.width = img.width;
  c.height = img.height;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas 2D no disponible");
  ctx.drawImage(img, 0, 0);
  const datos = ctx.getImageData(0, 0, c.width, c.height).data;
  const alfa = new Uint8Array(c.width * c.height);
  for (let i = 0; i < alfa.length; i++) alfa[i] = datos[i * 4 + 3];
  return bboxesDeAlfa(alfa, c.width, c.height);
}

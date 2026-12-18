export type Tema = "rosa" | "malva" | "empolvado" | "vino" | "blush";
export type Caja = { x: number; y: number; w: number; h: number };
export type Incluye = { nombre: string; tono: string; itemIndex: 1 | 2 | 3 };
export type HeroItem = {
  id: string;
  nombre: string;
  palabra: string;
  subtitulo: string;
  precio: number | null; // null: la cajita no tiene precio publicado y se consulta por WhatsApp
  stock: number;
  descripcion: string;
  tema: Tema;
  hojaUrl: string;
  bboxes: [Caja, Caja, Caja, Caja];
  incluye: Incluye[];
};
export type Pieza = { celda: 1 | 2 | 3; x: number; y: number; w: number; rot: number; borrosa?: boolean };

export const TEMAS: Record<Tema, Record<"bg" | "bgDeep" | "word" | "ink" | "accent" | "sh", string>> = {
  rosa: { bg: "#F4ACB6", bgDeep: "#D09296", word: "#FFFFFF", ink: "#6C2132", accent: "#FFD815", sh: "#6C2132" },
  malva: { bg: "#A24F66", bgDeep: "#6C2132", word: "#FBDDE0", ink: "#FFFFFF", accent: "#FFD815", sh: "#3A0E18" },
  empolvado: { bg: "#D09296", bgDeep: "#AE6175", word: "#FFFFFF", ink: "#572737", accent: "#FFD815", sh: "#572737" },
  vino: { bg: "#6C2132", bgDeep: "#3A0E18", word: "#F4ACB6", ink: "#FBDDE0", accent: "#FFD815", sh: "#1A0509" },
  blush: { bg: "#FBDDE0", bgDeep: "#F4ACB6", word: "#B16277", ink: "#6C2132", accent: "#FFD815", sh: "#6C2132" },
};

export const MARCO = { w: 1440, h: 900 };
export const DURACION_BARRIDO = 970;
// Anexo A de docs/prompt-maestro-hero.md: cobertura medida de Blendy (t, c).
const COBERTURA: ReadonlyArray<readonly [number, number]> = [
  [0, 0], [0.031, 0.006], [0.134, 0.012], [0.206, 0.023], [0.278, 0.047], [0.34, 0.07], [0.412, 0.105],
  [0.485, 0.158], [0.546, 0.246], [0.583, 0.55], [0.62, 0.825], [0.69, 0.9], [0.79, 0.94], [0.85, 0.956],
  [0.93, 0.975], [1, 1],
];

// Interpolación smoothstep entre puntos vecinos (3k² − 2k³), como indica el anexo.
export function cover(p: number): number {
  const t = Math.min(1, Math.max(0, p));
  for (let k = 1; k < COBERTURA.length; k++) {
    const [t1, c1] = COBERTURA[k];
    if (t <= t1) {
      const [t0, c0] = COBERTURA[k - 1];
      const s = (t - t0) / (t1 - t0);
      return c0 + (c1 - c0) * (s * s * (3 - 2 * s));
    }
  }
  return 1;
}

export const CAJA = { x: 518, y: 138, w: 372 };
// Anexo B. [cx, cy, w, h] con centro en (cx, cy).
export const SOMBRAS = [
  { x: 345, y: 650, w: 170, h: 24 },
  { x: 720, y: 708, w: 320, h: 30 },
  { x: 1318, y: 638, w: 160, h: 22 },
  { x: 1045, y: 760, w: 150, h: 22 },
];
// Plantilla Berry del anexo B (rot en grados). Celda 1 = arriba-der, 2 = abajo-izq, 3 = abajo-der.
export const PIEZAS_ITEMS: Pieza[] = [
  { celda: 2, x: 383, y: 178, w: 104, rot: 0 },
  { celda: 3, x: 960, y: 232, w: 118, rot: 0 },
  { celda: 1, x: 295, y: 478, w: 129, rot: -8 },
  { celda: 1, x: 1247, y: 455, w: 123, rot: 15 },
  { celda: 2, x: 968, y: 590, w: 110, rot: 30 },
];
export const PIEZAS_CORNER: Pieza[] = [
  { celda: 1, x: -15, y: 590, w: 255, rot: 0, borrosa: true },
  { celda: 3, x: 1282, y: 40, w: 200, rot: 0, borrosa: true },
];

// Espejo de las variables CSS de .hero-crop: s = W/bw, fondo 2048·s, posición -bx·s, -by·s.
export function recorte(b: Caja, anchoPx: number) {
  const s = anchoPx / b.w;
  return { s, ancho: b.w * s, alto: b.h * s, tamanoFondo: 2048 * s, posX: 0 - b.x * s, posY: 0 - b.y * s };
}

function luminancia(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contraste(a: string, b: string): number {
  const [claro, oscuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (claro + 0.05) / (oscuro + 0.05);
}

export const temaValido = (t: Tema) => contraste(TEMAS[t].ink, TEMAS[t].bg) >= 4.5;

export const formatoCOP = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });

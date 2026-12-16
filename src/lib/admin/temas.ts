import type { Tema } from "@/lib/types";

// Fondo y texto de cada tema: docs/prompt-maestro-hero.md §2. Solo estos cinco; no hay colores libres.
export const TEMAS: Record<Tema, { nombre: string; bg: string; ink: string }> = {
  rosa: { nombre: "Rosa", bg: "#F4ACB6", ink: "#6C2132" },
  malva: { nombre: "Malva", bg: "#B16277", ink: "#FFFFFF" },
  empolvado: { nombre: "Empolvado", bg: "#D09296", ink: "#572737" },
  vino: { nombre: "Vino", bg: "#6C2132", ink: "#FBDDE0" },
  blush: { nombre: "Blush", bg: "#FBDDE0", ink: "#6C2132" },
};

const CONTRASTE_MINIMO = 4.5;

function luminancia(hex: string) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// Razón de contraste WCAG entre dos colores #RRGGBB.
export function contraste(a: string, b: string) {
  const [claro, oscuro] = [luminancia(a), luminancia(b)].sort((p, q) => q - p);
  return (claro + 0.05) / (oscuro + 0.05);
}

export const contrasteTema = (t: Tema) => contraste(TEMAS[t].bg, TEMAS[t].ink);
export const temaCumple = (t: Tema) => contrasteTema(t) >= CONTRASTE_MINIMO;

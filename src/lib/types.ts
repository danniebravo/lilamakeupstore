// Espejo de supabase/schema.sql. Contrato compartido por catálogo, admin y hero.

export type Category = {
  id: string;
  nombre: string;
  slug: string;
  imagen: string | null;
  orden: number;
  padre_id: string | null;
};

export type Variant = {
  id: string;
  product_id: string;
  nombre: string;
  color_hex: string | null;
  stock: number;
  imagen: string | null;
  orden: number;
};

export type Product = {
  id: string;
  slug: string;
  nombre: string;
  marca: string;
  category_id: string | null;
  pitch: string | null;
  descripcion: string | null;
  modo_uso: string | null;
  precio: number; // COP
  precio_antes: number | null;
  imagenes: string[]; // [0] principal, [1] hover
  disponible: boolean;
  stock: number;
  destacado: boolean;
  nuevo: boolean;
  publicado: boolean;
  variants?: Variant[];
};

export type Tema = "rosa" | "malva" | "empolvado" | "vino" | "blush";

export type Showcase = {
  id: string;
  nombre: string;
  palabra: string;
  subtitulo: string | null;
  descripcion: string | null;
  precio: number | null;
  stock: number;
  tema: Tema;
  hoja_url: string | null;
  bboxes: { x: number; y: number; w: number; h: number }[] | null;
  incluye: { nombre: string; tono?: string; itemIndex: number }[];
  product_id: string | null;
  orden: number;
  activo: boolean;
};

export type Settings = {
  whatsapp: string;
  nequi: string;
  anuncio: string | null;
  entregas: string | null;
  horario: string | null;
  nosotros: Record<string, unknown>;
};

/** Producto agotado: no se puede agregar a la bolsa. */
export const agotado = (p: Pick<Product, "disponible" | "stock">) => !p.disponible || p.stock <= 0;

export const cop = (n: number) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);

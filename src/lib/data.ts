import { createClient } from "@supabase/supabase-js";
import { unstable_cache } from "next/cache";
import { DESCRIPCIONES } from "@/data/descripciones";
import { SEED_CATEGORIES, SEED_PRODUCTS, slugify } from "@/data/seed";
import type { Category, Product, Settings, Showcase } from "./types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
// Sin variables de entorno se sirve la semilla local (desarrollo). En producción siempre hay Supabase.
const db = url && key ? createClient(url, key) : null;

const seedCategories = (): Category[] =>
  SEED_CATEGORIES.map((c) => ({ id: c.slug, ...c, imagen: null, padre_id: null }));

const seedProducts = (): Product[] =>
  SEED_PRODUCTS.map((p) => ({
    id: slugify(`${p.marca}-${p.nombre}`),
    slug: slugify(`${p.marca}-${p.nombre}`),
    nombre: p.nombre,
    marca: p.marca,
    category_id: p.cat,
    pitch: DESCRIPCIONES[slugify(`${p.marca}-${p.nombre}`)]?.pitch ?? null,
    descripcion: DESCRIPCIONES[slugify(`${p.marca}-${p.nombre}`)]?.descripcion ?? null,
    modo_uso: DESCRIPCIONES[slugify(`${p.marca}-${p.nombre}`)]?.modo_uso ?? null,
    precio: p.precio,
    precio_antes: null,
    imagenes: p.fotos ?? [],
    disponible: true,
    stock: 10, // shortcut: stock real lo define la clienta en el admin
    destacado: false,
    nuevo: false,
    publicado: true,
    variants: (p.tonos ?? []).map((nombre, i) => ({
      id: `${slugify(p.nombre)}-${i}`,
      product_id: slugify(`${p.marca}-${p.nombre}`),
      nombre,
      color_hex: null,
      stock: 10,
      imagen: null,
      orden: i,
    })),
  }));

export async function getCategories(): Promise<Category[]> {
  if (!db) return seedCategories();
  const { data, error } = await db.from("categories").select("*").order("orden");
  if (error) throw error;
  return data;
}

export async function getProducts(opts: { categorySlug?: string } = {}): Promise<Product[]> {
  if (!db) {
    const all = seedProducts();
    return opts.categorySlug ? all.filter((p) => p.category_id === opts.categorySlug) : all;
  }
  let q = db.from("products").select("*, variants(*)").eq("publicado", true).order("creado", { ascending: false });
  if (opts.categorySlug) {
    const { data: cat } = await db.from("categories").select("id").eq("slug", opts.categorySlug).single();
    if (!cat) return [];
    q = q.eq("category_id", cat.id);
  }
  const { data, error } = await q;
  if (error) throw error;
  return data;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (!db) return seedProducts().find((p) => p.slug === slug) ?? null;
  const { data, error } = await db.from("products").select("*, variants(*)").eq("slug", slug).eq("publicado", true).maybeSingle();
  if (error) throw error;
  return data;
}

export async function getShowcase(): Promise<Showcase[]> {
  if (!db) return []; // el hero usa sus datos de demo
  const { data, error } = await db.from("showcase").select("*").eq("activo", true).order("orden");
  if (error) throw error;
  return data;
}

export async function getSettings(): Promise<Settings> {
  const fallback: Settings = { whatsapp: "573124477123", nequi: "3124477123", anuncio: null, entregas: null, horario: null, nosotros: {} };
  if (!db) return fallback;
  const { data, error } = await db.from("settings").select("*").eq("id", 1).single();
  if (error) throw error;
  return data;
}

// Solo lo que pinta el mega-menú; destacados primero. Caché de 5 min para no pegarle a la base en cada página.
export type BestItem = Pick<Product, "id" | "slug" | "nombre" | "precio" | "imagenes">;
const pick = (p: Product): BestItem => ({ id: p.id, slug: p.slug, nombre: p.nombre, precio: p.precio, imagenes: p.imagenes });
async function bestRaw(limit: number): Promise<BestItem[]> {
  if (!db) {
    const all = seedProducts();
    return [...all.filter((p) => p.destacado), ...all.filter((p) => !p.destacado)].slice(0, limit).map(pick);
  }
  const { data, error } = await db
    .from("products")
    .select("id,slug,nombre,precio,imagenes")
    .eq("publicado", true)
    .order("destacado", { ascending: false })
    .order("creado", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data;
}
export const getBest = unstable_cache(() => bestRaw(5), ["best-products"], { revalidate: 300 });

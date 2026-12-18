import { getSupabase } from "@/lib/supabase/client";
import { DESCRIPCIONES } from "@/data/descripciones";
import { SEED_CATEGORIES, SEED_PRODUCTS, slugify } from "@/data/seed";
import type { Category, Product, Settings, Showcase } from "@/lib/types";

// Todo va con el cliente del navegador: la sesión de la admin y las reglas RLS deciden qué se escribe.

export type ProductoFila = Pick<
  Product,
  "id" | "nombre" | "marca" | "precio" | "stock" | "disponible" | "publicado" | "imagenes" | "category_id"
>;
export type ProductoDatos = Omit<Product, "id" | "slug" | "variants">;
export type VarianteDatos = { id?: string; nombre: string; color_hex: string | null; stock: number; imagen: string | null };
export type CajitaDatos = Omit<Showcase, "id">;

function errorDB(e: { code?: string; message: string }, accion: string) {
  console.error(e);
  return new Error(
    e.code === "23505"
      ? "Ya existe uno igual. Cambia el nombre e inténtalo de nuevo."
      : `No se pudo ${accion}. Revisa tu conexión e inténtalo de nuevo.`,
  );
}

export async function actualizar(tabla: "products" | "showcase" | "categories", id: string, cambios: object) {
  const { error } = await getSupabase().from(tabla).update(cambios).eq("id", id);
  if (error) throw errorDB(error, "guardar el cambio");
}

// Productos

export async function listarProductos(): Promise<ProductoFila[]> {
  const { data, error } = await getSupabase()
    .from("products")
    .select("id,nombre,marca,precio,stock,disponible,publicado,imagenes,category_id")
    .order("nombre");
  if (error) throw errorDB(error, "cargar los productos");
  return data as ProductoFila[];
}

export async function obtenerProducto(id: string): Promise<Product> {
  const { data, error } = await getSupabase().from("products").select("*, variants(*)").eq("id", id).single();
  if (error) throw errorDB(error, "abrir el producto");
  return data as Product;
}

// Crea (id null) o actualiza, y sincroniza las variantes: borra las quitadas, actualiza las que tienen id y crea las nuevas.
export async function guardarProducto(
  id: string | null,
  datos: ProductoDatos,
  variantes: VarianteDatos[],
  idsAntes: string[],
): Promise<string> {
  const sb = getSupabase();
  let productId: string;
  if (id) {
    const { error } = await sb.from("products").update(datos).eq("id", id);
    if (error) throw errorDB(error, "guardar el producto");
    productId = id;
  } else {
    const { data, error } = await sb
      .from("products")
      .insert({ ...datos, slug: slugify(`${datos.marca}-${datos.nombre}`) })
      .select("id")
      .single();
    if (error) throw errorDB(error, "crear el producto");
    productId = data.id;
  }

  const conId = variantes.filter((v) => v.id);
  const quitar = idsAntes.filter((i) => !conId.some((v) => v.id === i));
  if (quitar.length) {
    const { error } = await sb.from("variants").delete().in("id", quitar);
    if (error) throw errorDB(error, "quitar los tonos");
  }

  const filas = variantes.map((v, orden) => ({
    nombre: v.nombre,
    color_hex: v.color_hex,
    stock: v.stock,
    imagen: v.imagen,
    orden,
    product_id: productId,
  }));
  const existentes = variantes.map((v, i) => ({ ...filas[i], id: v.id })).filter((f) => f.id);
  if (existentes.length) {
    const { error } = await sb.from("variants").upsert(existentes);
    if (error) throw errorDB(error, "guardar los tonos");
  }
  const nuevas = filas.filter((_, i) => !variantes[i].id);
  if (nuevas.length) {
    const { error } = await sb.from("variants").insert(nuevas);
    if (error) throw errorDB(error, "guardar los tonos");
  }
  return productId;
}

export async function eliminarProducto(id: string) {
  const { error } = await getSupabase().from("products").delete().eq("id", id);
  if (error) throw errorDB(error, "eliminar el producto");
}

// Categorías

export async function listarCategorias(): Promise<Category[]> {
  const { data, error } = await getSupabase().from("categories").select("*").order("orden");
  if (error) throw errorDB(error, "cargar las categorías");
  return data as Category[];
}

export async function guardarCategoria(id: string | null, datos: { nombre: string; orden: number }) {
  const sb = getSupabase();
  const { error } = id
    ? await sb.from("categories").update(datos).eq("id", id)
    : await sb.from("categories").insert({ ...datos, slug: slugify(datos.nombre) });
  if (error) throw errorDB(error, "guardar la categoría");
}

export async function eliminarCategoria(id: string) {
  const { error } = await getSupabase().from("categories").delete().eq("id", id);
  if (error) throw errorDB(error, "eliminar la categoría");
}

// Cajitas del hero

export async function listarCajitas(): Promise<Showcase[]> {
  const { data, error } = await getSupabase().from("showcase").select("*").order("orden");
  if (error) throw errorDB(error, "cargar las cajitas");
  return data as Showcase[];
}

export async function obtenerCajita(id: string): Promise<Showcase> {
  const { data, error } = await getSupabase().from("showcase").select("*").eq("id", id).single();
  if (error) throw errorDB(error, "abrir la cajita");
  return data as Showcase;
}

export async function guardarCajita(id: string | null, datos: CajitaDatos): Promise<string> {
  const sb = getSupabase();
  if (id) {
    const { error } = await sb.from("showcase").update(datos).eq("id", id);
    if (error) throw errorDB(error, "guardar la cajita");
    return id;
  }
  const { data, error } = await sb.from("showcase").insert(datos).select("id").single();
  if (error) throw errorDB(error, "crear la cajita");
  return data.id;
}

export async function eliminarCajita(id: string) {
  const { error } = await getSupabase().from("showcase").delete().eq("id", id);
  if (error) throw errorDB(error, "eliminar la cajita");
}

// Ajustes (fila única id = 1)

export async function obtenerAjustes(): Promise<Settings> {
  const { data, error } = await getSupabase().from("settings").select("*").eq("id", 1).single();
  if (error) throw errorDB(error, "cargar los ajustes");
  return data as Settings;
}

export async function guardarAjustes(s: Settings) {
  const { error } = await getSupabase().from("settings").update(s).eq("id", 1);
  if (error) throw errorDB(error, "guardar los ajustes");
}

// Storage: sube el blob tal cual (la hoja de la cajita no se recomprime) y devuelve su URL pública.
export async function subirArchivo(blob: Blob, carpeta: string): Promise<string> {
  const sb = getSupabase();
  const ext = blob.type.split("/")[1] ?? "bin";
  const ruta = `${carpeta}/${crypto.randomUUID()}.${ext}`;
  const { error } = await sb.storage.from("fotos").upload(ruta, blob, { contentType: blob.type, cacheControl: "31536000" });
  if (error) throw errorDB(error, "subir la foto");
  return sb.storage.from("fotos").getPublicUrl(ruta).data.publicUrl;
}

// Catálogo inicial: solo si no hay productos. Stock 10 como en src/lib/data.ts; la clienta lo ajusta.
export async function importarCatalogo() {
  const sb = getSupabase();
  const { count, error: errCuenta } = await sb.from("products").select("id", { count: "exact", head: true });
  if (errCuenta) throw errorDB(errCuenta, "revisar el catálogo");
  if (count) throw new Error("Ya hay productos cargados, no se importa de nuevo.");

  const { data: cats, error: errCats } = await sb
    .from("categories")
    .upsert(SEED_CATEGORIES.map((c) => ({ nombre: c.nombre, slug: c.slug, orden: c.orden })), { onConflict: "slug" })
    .select("id,slug");
  if (errCats) throw errorDB(errCats, "importar las categorías");
  const idCategoria = Object.fromEntries(cats.map((c) => [c.slug, c.id]));

  const slugDe = (p: (typeof SEED_PRODUCTS)[number]) => slugify(`${p.marca}-${p.nombre}`);
  const { data: prods, error: errProds } = await sb
    .from("products")
    .insert(
      SEED_PRODUCTS.map((p) => ({
        nombre: p.nombre,
        marca: p.marca,
        slug: slugDe(p),
        ...DESCRIPCIONES[slugDe(p)],
        category_id: idCategoria[p.cat] ?? null,
        precio: p.precio,
        disponible: true,
        stock: 10,
        publicado: true,
        imagenes: p.fotos ?? [],
      })),
    )
    .select("id,slug");
  if (errProds) throw errorDB(errProds, "importar los productos");
  const idProducto = Object.fromEntries(prods.map((p) => [p.slug, p.id]));

  const tonos = SEED_PRODUCTS.flatMap((p) =>
    (p.tonos ?? []).map((nombre, orden) => ({ product_id: idProducto[slugDe(p)], nombre, stock: 10, orden })),
  );
  if (tonos.length) {
    const { error } = await sb.from("variants").insert(tonos);
    if (error) throw errorDB(error, "importar los tonos");
  }
}

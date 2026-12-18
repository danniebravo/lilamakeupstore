import type { MetadataRoute } from "next";
import { getCategories, getProducts } from "@/lib/data";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // sin base de datos el sitemap queda solo con las páginas fijas
  const [categorias, productos] = await Promise.all([getCategories().catch(() => []), getProducts().catch(() => [])]);
  return [
    ...["", "/cajitas", "/nosotros"].map((ruta) => ({ url: `${SITE_URL}${ruta}` })),
    ...categorias.map((c) => ({ url: `${SITE_URL}/categoria/${c.slug}` })),
    ...productos.map((p) => ({ url: `${SITE_URL}/producto/${p.slug}` })),
  ];
}

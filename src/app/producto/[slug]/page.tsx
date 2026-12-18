import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import Badges, { descuento } from "@/components/catalog/Badges";
import ProductCard from "@/components/catalog/ProductCard";
import ProductoCompra from "@/components/catalog/ProductoCompra";
import ProductoGaleria from "@/components/catalog/ProductoGaleria";
import { getCategories, getProductBySlug, getProducts, getSettings } from "@/lib/data";
import { cop } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug).catch(() => null);
  if (!p) return {};
  const descripcion = p.pitch ?? `${p.nombre} de ${p.marca} por ${cop(p.precio)}. Pídelo por WhatsApp.`;
  return {
    title: p.nombre,
    description: descripcion,
    openGraph: { title: p.nombre, description: descripcion, ...(p.imagenes[0] && { images: [p.imagenes[0]] }) },
  };
}

export default async function ProductoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) notFound();

  const [categorias, settings, h] = await Promise.all([getCategories(), getSettings(), headers()]);
  const categoria = categorias.find((c) => c.id === p.category_id);
  const relacionados = categoria
    ? (await getProducts({ categorySlug: categoria.slug })).filter((x) => x.id !== p.id).slice(0, 4)
    : [];
  // la URL va en el mensaje de WhatsApp: se toma del host real de la petición
  const url = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host") ?? ""}/producto/${p.slug}`;

  return (
    <>
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-10 md:grid-cols-2 md:gap-16 md:px-12 md:py-16">
        <ProductoGaleria nombre={p.nombre} imagenes={p.imagenes} />
        <div>
          {categoria && (
            <nav aria-label="Ruta" className="label flex min-h-11 items-center text-[0.625rem]">
              <Link href={`/categoria/${categoria.slug}`} className="link-grow inline-flex h-11 items-center">{categoria.nombre}</Link>
            </nav>
          )}
          <p className="label mt-4 text-vino-2">{p.marca}</p>
          <h1 className="mt-2 font-display text-4xl leading-tight md:text-5xl">{p.nombre}</h1>
          {p.pitch && <p className="mt-3 text-lg">{p.pitch}</p>}
          <div className="mt-4">
            <Badges p={p} size="lg" />
          </div>
          <p className="mt-4 text-2xl">
            {p.precio_antes && p.precio_antes > p.precio && <s className="mr-3 text-base">{cop(p.precio_antes)}</s>}
            <span className="font-medium">{cop(p.precio)}</span>
            {descuento(p) > 0 && <span className="ml-3 text-sm">Ahorras {descuento(p)}%</span>}
          </p>

          <ProductoCompra product={p} whatsapp={settings.whatsapp} url={url} />

          {p.modo_uso && (
            <section className="mt-10 border-t border-vino/15 pt-6">
              <h2 className="label">Modo de uso</h2>
              <p className="mt-3 whitespace-pre-line text-sm">{p.modo_uso}</p>
            </section>
          )}
          {p.descripcion && (
            <section className="mt-6">
              <h2 className="label">Descripción</h2>
              <p className="mt-3 whitespace-pre-line text-sm">{p.descripcion}</p>
            </section>
          )}
        </div>
      </section>

      {relacionados.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 pb-20 md:px-12">
          <h2 className="label">Combínalo con</h2>
          <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
            {relacionados.map((r) => (
              <li key={r.id}>
                <ProductCard product={r} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
